import type { QueueModel } from '../domain/model';
import type { EngineInput, Metrics } from '../domain/types';
import { nextPowOverFactorialTerm } from '../numeric/series';

export const MMN_INF: QueueModel = {
  info: {
    id: 'MMN_INF',
    kendall: 'M/M/n/∞',
    assumptions: [
      'Poisson arrival process (Markovian inter-arrivals)',
      'Exponential service times',
      'n identical parallel servers',
      'Infinite buffer (no losses)',
      'FIFO',
      'Stationary regime exists iff ρ < 1'
    ]
  },

  supports(input: EngineInput): boolean {
    return input.servers > 1 && input.bufferCapacity === 'infinite';
  },

  compute(input: EngineInput): Metrics {
    const { lambda, mu, servers: n } = input;
    const b = 1 / mu;
    const y = lambda / mu;
    const rho = y / n;
    const eta = 1 - rho;
    const stable = rho < 1;

    const piLoss = 0;
    const pi0 = 1;
    const lambdaEff = lambda;
    const lambdaLoss = 0;

    let term = 1;
    let sum = term; 
    for (let k = 1; k <= n - 1; k += 1) {
      term = nextPowOverFactorialTerm(term, y, k);
      sum += term;
    }
    term = nextPowOverFactorialTerm(term, y, n);
    const tail = stable ? (term * (1 / (1 - rho))) : Number.POSITIVE_INFINITY;
    const p0 = stable ? 1 / (sum + tail) : undefined;

    const pWait = stable && p0 !== undefined ? term * (1 / (1 - rho)) * p0 : undefined;

    const Lq = stable && pWait !== undefined ? (pWait * rho) / (1 - rho) : Number.POSITIVE_INFINITY;
    const Wq = stable ? Lq / lambda : Number.POSITIVE_INFINITY;

    const W = stable ? Wq + b : Number.POSITIVE_INFINITY;
    const L = stable ? lambda * W : Number.POSITIVE_INFINITY;

    const busyServers = stable ? y : Math.min(y, n);

    return {
      lambda,
      mu,
      b,
      n,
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
      pWait,
      Lq,
      L,
      Wq,
      W
    };
  }
};
