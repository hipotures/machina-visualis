// Independent command-line check for producers before a candidate enters the catalog.
import { readFileSync } from 'node:fs';
import { checkScheme } from './scheme.mjs';

const [shape, path] = process.argv.slice(2);
if (process.argv.length !== 4) throw Error('Usage: node scripts/verify-scheme.mjs SHAPE FILE');
const {rank, ring, nnz} = checkScheme(readFileSync(path, 'utf8'), shape);
console.log(`rank=${rank} ring=${ring} nnz=${nnz} mismatches=0`);
