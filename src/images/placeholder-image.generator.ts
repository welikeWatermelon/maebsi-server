import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import sharp from 'sharp';
import { type AppConfig, appConfig } from '../config/app.config.js';
import type {
  ImageGenerator,
  ImageRequest,
} from './interfaces/image-generator.interface.js';

/** API 키 없이 개발할 때 쓰는 옷 모양 그림. 옷 조합마다 색이 다르다. */
@Injectable()
export class PlaceholderImageGenerator implements ImageGenerator {
  constructor(@Inject(appConfig.KEY) { isProduction }: AppConfig) {
    if (isProduction)
      throw new Error('개발용 그림은 실제 서비스에서 쓸 수 없습니다.');
  }

  generate({ pieces }: ImageRequest): Promise<Buffer> {
    const color = createHash('sha256')
      .update(pieces.join())
      .digest('hex')
      .slice(0, 6);
    return sharp(Buffer.from(drawOutfit(`#${color}`)))
      .modulate({ saturation: 0.2 })
      .png()
      .toBuffer();
  }
}

/** 겉옷, 바지, 신발 모양. 배경은 투명하다. */
function drawOutfit(color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="896" height="1200">
    <path fill="#2b2d31" d="M330 560h236l30 480h-116l-32-340-32 340H300z"/>
    <path fill="#17181a" d="M280 1070h130v70H250zM486 1070h130l30 70H486z"/>
    <path fill="${color}" d="M340 60h216l170 90 60 480H676l-30-260v390H250V370l-30 260H110l60-480z"/>
  </svg>`;
}
