import type { QueueModel } from '../domain/model';
import type { EngineInput, Metrics } from '../domain/types';

export const MM1_INF: QueueModel = {
  info: {
    id: 'MM1_INF',
    kendall: 'M/M/1/∞',
    assumptions: [
      'Poisson arrival process (Markovian inter-arrivals)',
      'Exponential service times',
      'Single server',
      'Infinite buffer (no losses)',
      'FIFO',
      'Stationary regime exists iff ρ < 1'
    ]
  },

  supports(input: EngineInput): boolean {
    return input.servers === 1 && input.bufferCapacity === 'infinite';
  },

  compute(input: EngineInput): Metrics {
    const { lambda, mu } = input;
    const b = 1 / mu;
    const y = lambda / mu;
    const rho = y; 
    const eta = 1 - rho;

    const stable = rho < 1;

    const piLoss = 0;
    const pi0 = 1;
    const lambdaEff = lambda;
    const lambdaLoss = 0;

    const p0 = stable ? 1 - rho : undefined;

    const L = stable ? rho / (1 - rho) : Number.POSITIVE_INFINITY;
    const Lq = stable ? (rho * rho) / (1 - rho) : Number.POSITIVE_INFINITY;

    const W = stable ? 1 / (mu - lambda) : Number.POSITIVE_INFINITY;
    const Wq = stable ? rho / (mu - lambda) : Number.POSITIVE_INFINITY;

    const busyServers = stable ? rho : 1; 

    return {
      lambda,
      mu,
      b,
      n: 1,
      bufferCapacity: 'infinite',
      y,
      p0,
      piLoss,
      pi0,
      lambdaEff,
      lambdaLoss,
      busyServers,
      rho,
      eta,
      Lq,
      L,
      Wq,
      W
    };
  }
};
