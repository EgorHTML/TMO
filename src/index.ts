import { parseEngineInput } from './domain/validation';
import type { EngineInput, EngineResult, Metrics } from './domain/types';
import { defaultRegistry } from './selection/defaultRegistry';

export * from './domain/types';

function stabilityWarnings(input: EngineInput, metrics: Metrics): string[] {
  const warnings: string[] = [];

  if (input.bufferCapacity === 'infinite') {
    if (!(metrics.rho < 1)) {
      warnings.push(
        'Стационарный режим отсутствует: для системы с неограниченной очередью нужно ρ < 1 (иначе ожидание/очередь растут без ограничения).'
      );
    }
  }

  if (input.lambda === 0) {
    warnings.push('λ = 0: система не получает заявки; все метрики очереди будут нулевые.');
  }

  if (metrics.piLoss > 0) {
    warnings.push('Модель предполагает потери заявок при переполнении (finite capacity). Метрики Wq/Lq считаются для обслуженных заявок (λ\').');
  }

  return warnings;
}

export function calculate(input: unknown): EngineResult {
  const parsed = parseEngineInput(input);
  const model = defaultRegistry.pick(parsed);
  const metrics = model.compute(parsed);

  return {
    model: model.info,
    metrics,
    warnings: stabilityWarnings(parsed, metrics)
  };
}
