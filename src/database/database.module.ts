import { Global, Module } from '@nestjs/common';
import { DatabaseService } from './database.service.js';

/** 모든 기능이 쓰는 기반이라 전역으로 둔다. 기능 모듈에는 @Global을 붙이지 않는다. */
@Global()
@Module({ providers: [DatabaseService], exports: [DatabaseService] })
export class DatabaseModule {}
