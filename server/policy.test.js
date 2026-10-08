import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canReturn,transitions} from './policy.js';
test('return eligibility requires delivery inside seven days and no previous request',()=>{const now=Date.now();assert.equal(canReturn({status:'Delivered',deliveredAt:new Date(now-86400000)},now),true);assert.equal(canReturn({status:'Shipped',deliveredAt:new Date(now)},now),false);assert.equal(canReturn({status:'Delivered',deliveredAt:new Date(now-8*86400000)},now),false);assert.equal(canReturn({status:'Delivered',deliveredAt:new Date(now),returnRequest:{status:'Rejected'}},now),false);assert.equal(canReturn({status:'Delivered'},now),false);});
test('delivery cannot skip shipping and shipped orders cannot cancel',()=>{assert.equal(transitions.Placed.includes('Delivered'),false);assert.equal(transitions.Shipped.includes('Cancelled'),false);assert.equal(transitions.Shipped.includes('Delivered'),true);});
