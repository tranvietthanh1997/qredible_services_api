/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { Logger } from '@nestjs/common';
import * as Bull from 'bull';
import { Job, Queue } from 'bull';

import { redisOptions } from '~config/redisConfig';

export interface ConsumerOptions {
  noOfConsumers: number;
  name?: string;
  processFunc: (job: Job) => any;
}

export class BaseQueueProcessor {
  protected readonly logger = new Logger(this.constructor.name);

  protected queue: Queue;
  protected queueName: string;
  protected isStarted = false;
  protected jobNameConsumers = new Map<string, ConsumerOptions>();
  protected noOfConsumers: number;

  constructor(queueName: string, noOfConsumers: number) {
    this.queueName = queueName;
    this.noOfConsumers = noOfConsumers;
    this.logger.log(
      `Initialized processor for queue [queueName=${this.queueName}, noOfConsumers=${this.noOfConsumers}]`
    );
  }

  protected async startConsumer(options: ConsumerOptions): Promise<void> {
    const { processFunc, name } = options;
    if (!this.queueName) {
      throw new Error('`queueName` must be set');
    }
    const hasConsumer = this.jobNameConsumers.has(name);
    if (!hasConsumer) {
      let noOfConsumersToUse = 0;
      if (!this.queue) {
        this.queue = new Bull(this.queueName, { redis: redisOptions });
        noOfConsumersToUse = this.noOfConsumers;
      }
      if (name) {
        this.queue.process(name, noOfConsumersToUse, async (job, done) => {
          await this.doProcess(processFunc, job, done, name);
        });
      } else {
        this.queue.process(noOfConsumersToUse, async (job, done) => {
          await this.doProcess(processFunc, job, done);
        });
      }
      this.jobNameConsumers.set(name, options);
      this.isStarted = true;
      this.addQueueEventListeners();
      this.logger.log(
        `STARTED consumer for queue [queueName=${this.queueName}, jobName=${name}, consumers=${noOfConsumersToUse}]`
      );
    }
  }

  private async doProcess(
    processFunc: (job: Job) => any,
    job: Job,
    done: Bull.DoneCallback,
    name?: string
  ): Promise<void> {
    try {
      const result = await processFunc(job);
      done(null, result);
    } catch (error) {
      this.logger.error(
        `Failed to process job [queueName=${this.queueName}, namedJob=${name}, job=${JSON.stringify(job.data)}]. ${
          error.stack || error.message
        }`
      );
      if (!this.shouldRetryOnError(error)) {
        this.logger.debug(`Job attempts [attempts=${job.opts.attempts}, attemptsMade=${job.attemptsMade}]`);
        job.opts.attempts = job.attemptsMade + 1;
      }
      done(error);
    }
  }

  protected shouldRetryOnError(_error: Error): boolean {
    return true;
  }

  async stopAllConsumers(): Promise<void> {
    if (this.isStarted) {
      await this.queue.close();
      this.queue = null;
      this.isStarted = false;
      this.jobNameConsumers.clear();
      this.logger.log(`STOPPED consumer for queue [queueName=${this.queueName}]`);
    }
  }

  protected addQueueEventListeners(): void {
    if (this.isStarted && this.jobNameConsumers.size < 2) {
      this.queue
        .on('active', (job, _jobPromise): void => {
          this.onActive(job);
        })
        .on('completed', (job, result): void => {
          this.onComplete(job, result);
        })
        .on('error', (error): void => {
          this.onError(error);
        })
        .on('failed', (job, error): void => {
          this.onFailed(job, error);
        });
      this.logger.debug(`Added event listeners for queue [queueName=${this.queueName}]`);
    }
  }

  protected onActive(job: Job): void {
    this.logger.debug(
      `Processing job#${job.id} of type ${job.name} on queue '${job.queue.name}'. Data: ${JSON.stringify(job.data)}`
    );
  }

  protected onComplete(job: Job, result: any): void {
    this.logger.debug(
      `Completed job#${job.id} of type ${job.name} on queue '${job.queue.name}'. Result: ${JSON.stringify(result)}`
    );
  }

  protected onFailed(_job: Job, _error: Error): void {
    // this.logger.error(
    //   `Failed job#${job.id} of type ${job.name} on queue '${job.queue.name}': ${error.message}`,
    //   error.stack
    // );
  }

  protected onError(error: Error): void {
    this.logger.error(error);
  }
}
