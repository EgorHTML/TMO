import type { QueueModel } from '../domain/model';
import type { EngineInput, Metrics } from '../domain/types';

export const MM1_0: QueueModel = {
  info: {
    id: 'MM1_0',
    kendall: 'M/M/1/0',
    assumptions: [
      'Poisson arrival process (Markovian inter-arrivals)',
      'Exponential service times',
      'Single server',
      'No buffer (loss system)',
      'FIFO (trivial here)',
      'Stationary regime always exists for loss systems'
    ]
  },

  supports(input: EngineInput): boolean {
    return input.servers === 1 && input.bufferCapacity === 0;
  },

  compute(input: EngineInput): Metrics {
    const { lambda, mu } = input;
    const b = 1 / mu;
    const y = lambda / mu;

    const p0 = 1 / (1 + y);
    const p1 = 1 - p0;

    const piLoss = p1;
    const pi0 = p0;

    const lambdaEff = lambda * pi0;
    const lambdaLoss = lambda * piLoss;

    const busyServers = p1; 
    const rho = busyServers; 
    const eta = 1 - rho;

    const Lq = 0;
    const Wq = 0;

    const L = busyServers; 
    const W = lambdaEff > 0 ? L / lambdaEff : 0;

    return {
      lambda,
      mu,
      b,
      n: 1,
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
