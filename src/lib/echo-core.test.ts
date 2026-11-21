import assert from 'node:assert/strict';import test from 'node:test';
import {assembleReceiptFields,canonicalReceipt,crc32,normalizeMessage,progressAt,C_KM_PER_SECOND} from './echo-core.ts';
test('CRC32 known vector',()=>assert.equal(crc32(new TextEncoder().encode('123456789')),'cbf43926'));
test('UTF8 different accents',()=>assert.notEqual(crc32(new TextEncoder().encode('a')),crc32(new TextEncoder().encode('á'))));
test('NFC normalization',()=>assert.equal(normalizeMessage(' e\u0301 '),'é'));
test('reject invalid messages',()=>{assert.throws(()=>normalizeMessage('  '));assert.throws(()=>normalizeMessage('x'.repeat(141)));assert.throws(()=>normalizeMessage('hello\u0000'));});
test('deterministic arrival and receipt',()=>{const p=assembleReceiptFields('test','Exploremos','2026-11-21T00:00:00.000Z','2026-11-21T00:00:00.000Z',C_KM_PER_SECOND*3600);assert.equal(p.lightSecondsApprox,3600);assert.equal(p.estimatedCompletionUtc,'2026-11-21T01:00:00.000Z');assert.equal(canonicalReceipt(p),canonicalReceipt({...p}));});
test('progress clamped',()=>{const s='2026-11-21T00:00:00.000Z',e='2026-11-21T01:00:00.000Z';assert.equal(progressAt(s,e,'2026-11-20T23:59:00.000Z'),0);assert.equal(progressAt(s,e,'2026-11-21T00:30:00.000Z'),0.5);assert.equal(progressAt(s,e,'2026-11-21T03:00:00.000Z'),1);});
