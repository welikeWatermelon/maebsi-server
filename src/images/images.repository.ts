import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Inject, Injectable } from '@nestjs/common';
import { type AppConfig, appConfig } from '../config/app.config.js';

export interface ImageFiles {
  full: Buffer;
  thumbnail: Buffer;
}

export interface ImageUrls {
  url: string;
  thumbnailUrl: string;
}

/** 이미지를 서버 디스크에 둔다. 저장소를 옮길 때는 이 파일만 바꾼다. */
@Injectable()
export class ImagesRepository {
  constructor(@Inject(appConfig.KEY) private readonly config: AppConfig) {}

  async save(id: string, { full, thumbnail }: ImageFiles): Promise<void> {
    await mkdir(this.config.imageDir, { recursive: true });
    await writeFile(join(this.config.imageDir, `${id}.webp`), full);
    await writeFile(join(this.config.imageDir, `${id}-small.webp`), thumbnail);
  }

  getUrls(id: string): ImageUrls {
    const base = `${this.config.publicBaseUrl}/images/${id}`;
    return { url: `${base}.webp`, thumbnailUrl: `${base}-small.webp` };
  }
}
