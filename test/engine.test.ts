import { describe, expect, it } from 'vitest';

import { calculate } from '../src/index';

type Num = number;
function closeTo(a: Num, b: Num, eps = 1e-10) {
  expect(a).toBeCloseTo(b, Math.max(0, Math.ceil(-Math.log10(eps))));
}

describe('tmo-engine MVP (M/M/n/L)', () => {
  it('M/M/1/0 matches closed-form', () => {
    const lambda = 5;
    const mu = 10;
    const y = lambda / mu;
    const p0 = 1 / (1 + y);
    const p1 = 1 - p0;

    const res = calculate({ lambda, mu, servers: 1, bufferCapacity: 0 });

    expect(res.model.kendall).toBe('M/M/1/0');
    closeTo(res.metrics.y, y);
    closeTo(res.metrics.p0!, p0);
    closeTo(res.metrics.piLoss, p1);
    closeTo(res.metrics.lambdaEff, lambda * p0);
    closeTo(res.metrics.busyServers, p1);
    closeTo(res.metrics.Lq, 0);
    closeTo(res.metrics.Wq, 0);
  });

  it('M/M/1/∞ matches known formulas (ρ < 1)', () => {
    const lambda = 2;
    const mu = 3;
    const rho = lambda / mu;

    const L = rho / (1 - rho);
    const Lq = rho * rho / (1 - rho);
    const W = 1 / (mu - lambda);
    const Wq = rho / (mu - lambda);

    const res = calculate({ lambda, mu, servers: 1, bufferCapacity: 'infinite' });

    expect(res.model.kendall).toBe('M/M/1/∞');
    closeTo(res.metrics.rho, rho);
    closeTo(res.metrics.L, L);
    closeTo(res.metrics.Lq, Lq);
    closeTo(res.metrics.W, W);
    closeTo(res.metrics.Wq, Wq);

    // Little's law
    closeTo(res.metrics.L, res.metrics.lambdaEff * res.metrics.W);
    closeTo(res.metrics.Lq, res.metrics.lambdaEff * res.metrics.Wq);
  });

  it('M/M/n/∞ (Erlang C) satisfies Little’s law', () => {
    const res = calculate({ lambda: 3, mu: 2, servers: 2, bufferCapacity: 'infinite' });

    expect(res.model.kendall).toBe('M/M/n/∞');
    expect(res.metrics.pWait).toBeTypeOf('number');

    closeTo(res.metrics.L, res.metrics.lambdaEff * res.metrics.W, 1e-9);
    closeTo(res.metrics.Lq, res.metrics.lambdaEff * res.metrics.Wq, 1e-9);
    expect(res.metrics.rho).toBeLessThan(1);
  });

  it('M/M/n/r (finite queue) uses λ\' in Little’s law', () => {
    const res = calculate({ lambda: 8, mu: 3, servers: 2, bufferCapacity: 3 });

    expect(res.model.kendall).toBe('M/M/n/r');

    closeTo(res.metrics.L, res.metrics.lambdaEff * res.metrics.W, 1e-9);
    closeTo(res.metrics.Lq, res.metrics.lambdaEff * res.metrics.Wq, 1e-9);
    expect(res.metrics.piLoss).toBeGreaterThanOrEqual(0);
    expect(res.metrics.piLoss).toBeLessThanOrEqual(1);
  });
});
