import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import sharp from 'sharp';
import { type AppConfig, appConfig } from '../config/app.config.js';
import type {
  ImageGenerator,
  ImageRequest,
} from './interfaces/image-generator.interface.js';

/** API 키 없이 개발할 때 쓰는 단색 이미지. 옷 조합마다 색이 다르다. */
@Injectable()
export class PlaceholderImageGenerator implements ImageGenerator {
  constructor(@Inject(appConfig.KEY) { isProduction }: AppConfig) {
    if (isProduction)
      throw new Error('단색 이미지는 실제 서비스에서 쓸 수 없습니다.');
  }

  generate({ pieces }: ImageRequest): Promise<Buffer> {
    const color = createHash('sha256')
      .update(pieces.join())
      .digest('hex')
      .slice(0, 6);
    return sharp({
      create: {
        width: 896,
        height: 1200,
        channels: 3,
        background: `#${color}`,
      },
    })
      .modulate({ saturation: 0.2 })
      .png()
      .toBuffer();
  }
}
