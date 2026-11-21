import assert from 'node:assert/strict';import test from 'node:test';
import {parseRangeRow,AU_KM,SPEED_OF_LIGHT_KM_S} from './horizons.ts';
test('Horizons extracts CSV exponential range and rate',()=>{const sample='header\n$$SOE\n2026-Nov-21 00:00, 1.732100000E+02, 1.2345E+01,\n$$EOE\n';assert.deepEqual(parseRangeRow(sample),{distanceAu:173.21,rangeRateKmS:12.345});assert.ok(173.21*AU_KM/SPEED_OF_LIGHT_KM_S>0);});
test('Horizons rejects invalid rows',()=>{assert.throws(()=>parseRangeRow('invalid'));assert.throws(()=>parseRangeRow('$$SOE\n2026-Nov-21 00:00, n.a., n.a.\n$$EOE'));});
