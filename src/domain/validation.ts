import { z } from 'zod';

import { type BufferCapacity, type EngineInput, InputValidationError } from './types';

const BufferCapacitySchema = z.union([
  z.literal('infinite'),
  z.number().int().nonnegative(),
  z.number()
]);

const EngineInputSchema = z
  .object({
    lambda: z.number().finite().nonnegative(),
    mu: z.number().finite().positive(),
    servers: z.number().int().positive(),
    bufferCapacity: BufferCapacitySchema
  })
  .strict();

export function normalizeBufferCapacity(value: unknown): BufferCapacity {
  if (value === 'infinite') return 'infinite';
  if (typeof value !== 'number') return 'infinite';
  if (!Number.isFinite(value)) return 'infinite';
  return Math.max(0, Math.floor(value));
}

export function parseEngineInput(input: unknown): EngineInput {
  const parsed = EngineInputSchema.safeParse(input);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`);
    throw new InputValidationError('Invalid engine input', issues);
  }

  const normalized: EngineInput = {
    ...parsed.data,
    bufferCapacity: normalizeBufferCapacity(parsed.data.bufferCapacity)
  };

  if (normalized.lambda === 0) {
    return normalized;
  }

  return normalized;
}
