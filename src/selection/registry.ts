import type { QueueModel } from '../domain/model';
import type { EngineInput } from '../domain/types';

export class ModelRegistry {
  private readonly models: QueueModel[];

  constructor(models: QueueModel[]) {
    this.models = models;
  }

  pick(input: EngineInput): QueueModel {
    const model = this.models.find((m) => m.supports(input));
    if (!model) {
      const kendall = `M/M/${input.servers}/${
        input.bufferCapacity === 'infinite' ? '∞' : input.bufferCapacity
      }`;
      throw new Error(`No model registered for ${kendall}`);
    }
    return model;
  }
}
