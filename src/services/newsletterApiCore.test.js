import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createNewsletterApi} from './newsletterApiCore.js';
test('signup requires explicit server acceptance and never invents an inbox confirmation',async()=>{
  const fields={firstName:' First ',lastName:' Last ',email:' fan@example.com ',country:'Vietnam'};
  let sent;
  const subscribe=createNewsletterApi({post:async(path,body)=>{sent={path,body};return {data:{accepted:true}};}});
  const result=await subscribe(fields);assert.equal(result.ok,true);assert.equal(sent.path,'/newsletter');assert.equal(sent.body.email,'fan@example.com');assert.match(result.message,/not yet enabled/);
  for(const client of [{post:async()=>({data:{}})},{post:async()=>{throw {response:{status:503}};}},{post:async()=>{throw {response:{status:429}};}}]) {
    const failure=await createNewsletterApi(client)(fields);assert.equal(failure.ok,false);assert.equal(failure.source,'error');assert.doesNotMatch(failure.message,/saved locally/);
  }
});
