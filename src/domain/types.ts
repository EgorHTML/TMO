export type BufferCapacity = number | 'infinite';

export interface EngineInput {
  lambda: number;
  mu: number;
  servers: number;
  bufferCapacity: BufferCapacity;
}

export interface ModelInfo {
  id: string;
  kendall: string;
  assumptions: string[];
}

export interface Metrics {
  lambda: number;
  mu: number;
  /** mean service time b = 1/μ */
  b: number;
  n: number;
  bufferCapacity: BufferCapacity;

  /** offered load a = λ/μ (in your docs: y = λ/μ = λb) */
  y: number;

  /** probability system is empty (state 0). Not always computed for approximations */
  p0?: number;

  /** blocking / loss probability πп (for finite capacity systems) */
  piLoss: number;
  /** service probability π0 = 1 - πп */
  pi0: number;

  /** effective throughput λ' = π0 λ */
  lambdaEff: number;
  /** loss intensity λ'' = πп λ */
  lambdaLoss: number;

  /** expected number of busy servers (k) */
  busyServers: number;
  /** utilization ρ = k/n (or equivalently λ'/(nμ)) */
  rho: number;
  /** idle fraction η = 1-ρ */
  eta: number;

  /** probability an arrival must wait (Erlang C) for infinite-queue multi-server models */
  pWait?: number;

  /** mean queue length Lq (l) */
  Lq: number;
  /** mean number in system L (m) */
  L: number;

  /** mean waiting time in queue Wq (w) */
  Wq: number;
  /** mean time in system W (u) */
  W: number;
}

export interface EngineResult {
  model: ModelInfo;
  metrics: Metrics;
  warnings: string[];
}

export class InputValidationError extends Error {
  readonly issues: string[];

  constructor(message: string, issues: string[]) {
    super(message);
    this.name = 'InputValidationError';
    this.issues = issues;
  }
}
