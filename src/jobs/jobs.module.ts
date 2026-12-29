import { Module } from '@nestjs/common';
import { JobRunnerService } from './job-runner.service.js';

@Module({ providers: [JobRunnerService], exports: [JobRunnerService] })
export class JobsModule {}
