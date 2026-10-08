import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deliveryFor} from './commerce.js';
import {canReturn,serviceTransitions} from './policy.js';
test('delivery rejects malformed pincodes and limits COD to eligible delivery coverage',()=>{assert.throws(()=>deliveryFor({},'000000'));assert.throws(()=>deliveryFor({},'123'));assert.equal(deliveryFor({codAvailable:false},'400001').codAvailable,false);assert.equal(deliveryFor({serviceablePincodes:['400001']},'110001').available,false);assert.equal(deliveryFor({serviceablePincodes:['400001'],codAvailable:true},'400001').codAvailable,true);});
test('order snapshots distinguish no returns from allowed replacements',()=>{const now=Date.now(),order={status:'Delivered',deliveredAt:new Date(now-86400000),items:[{returnDays:0,replacementDays:7}]};assert.equal(canReturn(order,now),false);assert.equal(canReturn(order,now,'Replacement'),true);assert.deepEqual(serviceTransitions({type:'Replacement'}).Received,['Replacement shipped']);assert.deepEqual(serviceTransitions({type:'Return'}).Received,['Refund pending']);assert.equal(canReturn({...order,items:[{returnDays:7},{returnDays:0}]},now),false);});
