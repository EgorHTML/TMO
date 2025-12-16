import type { QueueModel } from '../domain/model';
import type { EngineInput, Metrics } from '../domain/types';
import { geomSum, geomWeightedSum1ToR, nextPowOverFactorialTerm } from '../numeric/series';

export const MMN_R: QueueModel = {
  info: {
    id: 'MMN_R',
    kendall: 'M/M/n/r',
    assumptions: [
      'Poisson arrival process (Markovian inter-arrivals)',
      'Exponential service times',
      'n identical parallel servers',
      'Finite buffer: r waiting places (total capacity n+r)',
      'FIFO'
    ]
  },

  supports(input: EngineInput): boolean {
    return input.servers > 1 && typeof input.bufferCapacity === 'number' && input.bufferCapacity > 0;
  },

  compute(input: EngineInput): Metrics {
    const { lambda, mu, servers: n } = input;
    const r = input.bufferCapacity as number;
    const b = 1 / mu;
    const y = lambda / mu;

    const chi = y / n; 

    let term = 1; 
    let sum0ToNMinus1 = term;
    for (let k = 1; k <= n - 1; k += 1) {
      term = nextPowOverFactorialTerm(term, y, k);
      sum0ToNMinus1 += term;
    }
    const termN = nextPowOverFactorialTerm(term, y, n); 

    const geom = geomSum(chi, r); 
    const denom = sum0ToNMinus1 + termN * geom;
    const p0 = 1 / denom;

    const pn = termN * p0;
    const pFull = pn * Math.pow(chi, r);

    const piLoss = pFull;
    const pi0 = 1 - piLoss;

    const lambdaEff = lambda * pi0;
    const lambdaLoss = lambda * piLoss;

    const busyServers = lambdaEff / mu;
    const rho = busyServers / n;
    const eta = 1 - rho;

    const Lq = pn * geomWeightedSum1ToR(chi, r);
    const Wq = lambdaEff > 0 ? Lq / lambdaEff : 0;

    const L = Lq + busyServers;
    const W = lambdaEff > 0 ? L / lambdaEff : 0;

    return {
      lambda,
      mu,
      b,
      n,
      bufferCapacity: r,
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
