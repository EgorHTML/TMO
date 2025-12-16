import { calculate } from '../src/index';

const res = calculate({
  lambda: 3,
  mu: 2,
  servers: 2,
  bufferCapacity: 'infinite'
});

console.log(JSON.stringify(res, null, 2));
