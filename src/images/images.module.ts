import { Module } from '@nestjs/common';
import { ImagesRepository } from './images.repository.js';
import { ImagesService } from './images.service.js';
import { IMAGE_GENERATOR } from './interfaces/image-generator.interface.js';
import { PlaceholderImageGenerator } from './placeholder-image.generator.js';

@Module({
  providers: [
    { provide: IMAGE_GENERATOR, useClass: PlaceholderImageGenerator },
    ImagesRepository,
    ImagesService,
  ],
  exports: [ImagesService],
})
export class ImagesModule {}
