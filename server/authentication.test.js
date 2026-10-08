import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createAuth,requireAdmin} from './authentication.js';
async function exercise({claims={},existing=null,reject=false,token='valid-token',adminUid='firebase-uid'}={}){
 let verified,called=false,error;
 const req={headers:token?{authorization:'Bearer '+token}:{},body:{role:'admin'}};
 const res={code:200,status(n){this.code=n;return this;},json(value){this.body=value;return this;}};
 const auth=createAuth({configured:true,adminUid,getFirebase:()=>({verifyIdToken:async(t,revoked)=>{verified={t,revoked};if(reject)throw Error();return {uid:'firebase-uid',email:'customer@example.com',...claims};}}),users:{findOne:async()=>existing,findOneAndUpdate:async(filter,update)=>({...update.$set,id:'mongo-id'})}});
 await auth(req,res,e=>{called=true;error=e;});
 return {req,res,verified,called,error};
}
test('missing or rejected Firebase tokens cannot reach protected handlers',async()=>{for(const options of [{token:null},{reject:true}]){const r=await exercise(options);assert.equal(r.res.code,401);assert.equal(r.called,false);}});
test('checks revocation and trusts a strict boolean verified admin claim only',async()=>{const customer=await exercise();assert.equal(customer.verified.revoked,true);assert.equal(customer.req.user.role,'customer');const spoof=await exercise({claims:{admin:'true'}});assert.equal(spoof.req.user.role,'customer');const admin=await exercise({claims:{admin:true,email_verified:true}});assert.equal(admin.req.user.role,'admin');let reached=false;requireAdmin(customer.req,customer.res,()=>reached=true);assert.equal(customer.res.code,403);assert.equal(reached,false);requireAdmin(admin.req,admin.res,()=>reached=true);assert.equal(reached,true);});
test('legacy email linking requires verified email and bound UIDs cannot change',async()=>{const unverified=await exercise({existing:{email:'customer@example.com'}});assert.equal(unverified.res.code,403);const verified=await exercise({existing:{email:'customer@example.com'},claims:{email_verified:true}});assert.equal(verified.called,true);const mismatch=await exercise({existing:{firebaseUid:'another-uid'}});assert.equal(mismatch.res.code,409);});

test('other Firebase admins, unverified owners and unconfigured owner access are denied',async()=>{for(const options of [{adminUid:''},{adminUid:'different-owner-uid'},{claims:{admin:true,email_verified:false}}]){const r=await exercise({claims:{admin:true,email_verified:true},...options});assert.equal(r.req.user.role,'customer');requireAdmin(r.req,r.res,()=>assert.fail('Admin handler must not run'));assert.equal(r.res.code,403);}});
