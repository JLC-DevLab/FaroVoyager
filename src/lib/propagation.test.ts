import assert from 'node:assert/strict';import test from 'node:test';
import {interceptLinear} from './propagation.ts';import {C_KM_PER_SECOND as c} from './echo-core.ts';
test('stationary one hour',()=>{const p=interceptLinear([0,0,0],[c*3600,0,0],[0,0,0]);assert.ok(Math.abs(p.lightSeconds-3600)<1e-9);});
test('outgoing radial',()=>{const d=c*1000,v=17,p=interceptLinear([0,0,0],[d,0,0],[v,0,0]);assert.ok(Math.abs(p.lightSeconds-d/(c-v))<1e-8);});
test('incoming',()=>assert.ok(interceptLinear([0,0,0],[c*1000,0,0],[-20,0,0]).lightSeconds<1000));
test('lateral',()=>assert.ok(interceptLinear([0,0,0],[c*1000,0,0],[0,10,0]).lightSeconds>1000));
test('origin translation',()=>{const x=interceptLinear([0,0,0],[1000000,200000,0],[10,3,0]),y=interceptLinear([35,100,200],[1000035,200100,200],[10,3,0]);assert.ok(Math.abs(x.lightSeconds-y.lightSeconds)<1e-10);});
test('invalid vector and subluminal rule',()=>{assert.throws(()=>interceptLinear([0,0,0],[1,0,0],[Infinity,0,0]));assert.throws(()=>interceptLinear([0,0,0],[1,0,0],[c,0,0]));assert.throws(()=>interceptLinear([0,0,0],[0,0,0],[1,0,0]));});
