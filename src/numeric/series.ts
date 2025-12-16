/**
 * Computes S = sum_{k=0..kMax} a^k / k! using a stable recurrence.
 */
export function sumPowOverFactorial(a: number, kMax: number): number {
  if (kMax < 0) return 0;
  let term = 1; // a^0/0!
  let sum = term;
  for (let k = 1; k <= kMax; k += 1) {
    term *= a / k;
    sum += term;
  }
  return sum;
}

/**
 * Returns t = a^k / k! using recurrence from previous term.
 */
export function nextPowOverFactorialTerm(prev: number, a: number, k: number): number {
  // prev is a^(k-1)/(k-1)!
  return prev * (a / k);
}

/** Geometric sum: Σ_{i=0..r} x^i */
export function geomSum(x: number, r: number): number {
  if (r < 0) return 0;
  if (r === 0) return 1;
  if (x === 1) return r + 1;
  return (1 - Math.pow(x, r + 1)) / (1 - x);
}

/** Weighted geometric sum: Σ_{i=1..r} i x^i */
export function geomWeightedSum1ToR(x: number, r: number): number {
  if (r <= 0) return 0;
  if (x === 1) {
    return (r * (r + 1)) / 2;
  }
  // Formula: x(1 - (r+1)x^r + r x^{r+1}) / (1-x)^2
  const xr = Math.pow(x, r);
  const xr1 = xr * x;
  return (x * (1 - (r + 1) * xr + r * xr1)) / Math.pow(1 - x, 2);
}

export function clamp01(p: number): number {
  if (Number.isNaN(p)) return NaN;
  if (p < 0) return 0;
  if (p > 1) return 1;
  return p;
}
