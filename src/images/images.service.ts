import { randomUUID } from 'node:crypto';
import { Inject, Injectable, Logger } from '@nestjs/common';
import sharp from 'sharp';
import {
  ImagesRepository,
  type ImageFiles,
  type ImageUrls,
} from './images.repository.js';
import {
  IMAGE_GENERATOR,
  type ImageGenerator,
  type ImageRequest,
} from './interfaces/image-generator.interface.js';

const MAX_ATTEMPTS = 3;
const MIN_WIDTH = 800;
const ASPECT_RATIO = 3 / 4;
const ASPECT_RATIO_TOLERANCE = 0.02;
/** 위젯 사진(118x158pt)의 3배보다 조금 크게. 자르지 않고 전체를 줄인다. */
const THUMBNAIL_WIDTH = 360;

@Injectable()
export class ImagesService {
  private readonly logger = new Logger(ImagesService.name);

  constructor(
    @Inject(IMAGE_GENERATOR) private readonly client: ImageGenerator,
    private readonly files: ImagesRepository,
  ) {}

  /** 이미지를 만들어 저장하고 ID를 돌려준다. 최대 3번 시도하고, 모두 실패하면 undefined. */
  async create(request: ImageRequest): Promise<string | undefined> {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        return await this.createOnce(request);
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        this.logger.warn(`이미지 만들기 ${attempt}번째 실패: ${reason}`);
      }
    }
    return undefined;
  }

  getUrls(id: string): ImageUrls {
    return this.files.getUrls(id);
  }

  private async createOnce(request: ImageRequest): Promise<string> {
    const source = await this.client.generate(request);
    await assertUsable(source);
    const id = randomUUID();
    await this.files.save(id, await convert(source));
    return id;
  }
}

async function assertUsable(source: Buffer): Promise<void> {
  const { width, height } = await sharp(source).metadata();
  const isRightShape =
    Math.abs(width / height - ASPECT_RATIO) <= ASPECT_RATIO_TOLERANCE;
  if (width < MIN_WIDTH || !isRightShape)
    throw new Error(`크기가 맞지 않습니다: ${width}x${height}`);
}

async function convert(source: Buffer): Promise<ImageFiles> {
  const [full, thumbnail] = await Promise.all([
    sharp(source).jpeg({ quality: 85 }).toBuffer(),
    sharp(source)
      .resize({ width: THUMBNAIL_WIDTH })
      .jpeg({ quality: 80 })
      .toBuffer(),
  ]);
  return { full, thumbnail };
}
