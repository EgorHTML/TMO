import type { QueueModel } from '../domain/model';
import type { EngineInput, Metrics } from '../domain/types';
import { sumPowOverFactorial } from '../numeric/series';

export const MMN_0: QueueModel = {
  info: {
    id: 'MMN_0',
    kendall: 'M/M/n/0',
    assumptions: [
      'Poisson arrival process (Markovian inter-arrivals)',
      'Exponential service times',
      'n identical parallel servers',
      'No buffer (loss system / Erlang B)',
      'Random routing among free servers',
      'Stationary regime always exists for loss systems'
    ]
  },

  supports(input: EngineInput): boolean {
    return input.servers > 1 && input.bufferCapacity === 0;
  },

  compute(input: EngineInput): Metrics {
    const { lambda, mu, servers: n } = input;
    const b = 1 / mu;
    const y = lambda / mu;

    const denom = sumPowOverFactorial(y, n);
    const p0 = 1 / denom;

    let term = 1; 
    for (let k = 1; k <= n; k += 1) {
      term *= y / k;
    }
    const pn = term * p0;

    const piLoss = pn;
    const pi0 = 1 - piLoss;

    const lambdaEff = lambda * pi0;
    const lambdaLoss = lambda * piLoss;

    const busyServers = lambdaEff / mu;
    const rho = busyServers / n;
    const eta = 1 - rho;

    const Lq = 0;
    const Wq = 0;
    const L = busyServers;
    const W = lambdaEff > 0 ? L / lambdaEff : 0;

    return {
      lambda,
      mu,
      b,
      n,
      bufferCapacity: 0,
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
