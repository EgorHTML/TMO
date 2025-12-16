import type { QueueModel } from '../domain/model';
import type { BufferCapacity, EngineInput, Metrics } from '../domain/types';

function computeStateProbabilities(y: number, r: number): { p0: number; pk: number[] } {
  const K = r + 1;
  const pk: number[] = new Array(K + 1).fill(0);

  let p0: number;
  if (y === 1) {
    p0 = 1 / (K + 1);
    for (let k = 0; k <= K; k += 1) {
      pk[k] = p0;
    }
  } else {
    p0 = (1 - y) / (1 - Math.pow(y, K + 1));
    pk[0] = p0;
    for (let k = 1; k <= K; k += 1) {
      pk[k] = pk[k - 1] * y;
    }
  }

  return { p0, pk };
}

export const MM1_R: QueueModel = {
  info: {
    id: 'MM1_R',
    kendall: 'M/M/1/r',
    assumptions: [
      'Poisson arrival process (Markovian inter-arrivals)',
      'Exponential service times',
      'Single server',
      'Finite buffer: r waiting places (total capacity r+1)',
      'FIFO',
      'Stationary regime always exists for finite-capacity systems'
    ]
  },

  supports(input: EngineInput): boolean {
    return input.servers === 1 && typeof input.bufferCapacity === 'number' && input.bufferCapacity > 0;
  },

  compute(input: EngineInput): Metrics {
    const { lambda, mu } = input;
    const r = input.bufferCapacity as number;
    const b = 1 / mu;
    const y = lambda / mu;

    const { p0, pk } = computeStateProbabilities(y, r);

    const K = r + 1;
    const piLoss = pk[K];
    const pi0 = 1 - piLoss;

    const lambdaEff = lambda * pi0;
    const lambdaLoss = lambda * piLoss;

    let L = 0;
    for (let k = 0; k <= K; k += 1) L += k * pk[k];

    let Lq = 0;
    for (let k = 1; k <= K; k += 1) Lq += (k - 1) * pk[k];

    const busyServers = 1 - p0; 
    const rho = busyServers; 
    const eta = 1 - rho;

    const Wq = lambdaEff > 0 ? Lq / lambdaEff : 0;
    const W = lambdaEff > 0 ? L / lambdaEff : 0;

    return {
      lambda,
      mu,
      b,
      n: 1,
      bufferCapacity: r as BufferCapacity,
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
