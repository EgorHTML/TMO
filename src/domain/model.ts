import type { EngineInput, Metrics, ModelInfo } from './types';

export interface QueueModel {
  info: ModelInfo;
  supports(input: EngineInput): boolean;
  compute(input: EngineInput): Metrics;
}
