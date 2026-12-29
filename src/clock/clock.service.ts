import { Injectable } from '@nestjs/common';

/** 현재 시각. 테스트에서 원하는 시각으로 바꾸려고 new Date() 대신 쓴다. */
@Injectable()
export class ClockService {
  now(): Date {
    return new Date();
  }
}
