import { ModelRegistry } from './registry';

import { MM1_0 } from '../models/mm1_0';
import { MM1_INF } from '../models/mm1_inf';
import { MM1_R } from '../models/mm1_r';
import { MMN_0 } from '../models/mmn_0';
import { MMN_INF } from '../models/mmn_inf';
import { MMN_R } from '../models/mmn_r';

export const defaultRegistry = new ModelRegistry([
  MM1_0,
  MM1_R,
  MM1_INF,
  MMN_0,
  MMN_R,
  MMN_INF
]);
