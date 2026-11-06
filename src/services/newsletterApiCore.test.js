import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createNewsletterApi,createNewsletterActions} from './newsletterApiCore.js';
test('signup requires explicit server acceptance and never invents an inbox confirmation',async()=>{
  const fields={firstName:' First ',lastName:' Last ',email:' fan@example.com ',country:'Vietnam'};
  let sent;
  const subscribe=createNewsletterApi({post:async(path,body)=>{sent={path,body};return {data:{accepted:true}};}});
  const result=await subscribe(fields);assert.equal(result.ok,true);assert.equal(sent.path,'/newsletter');assert.equal(sent.body.email,'fan@example.com');assert.match(result.message,/If your address needs confirmation/);
  for(const client of [{post:async()=>({data:{}})},{post:async()=>{throw {response:{status:503}};}},{post:async()=>{throw {response:{status:429}};}}]) {
    const failure=await createNewsletterApi(client)(fields);assert.equal(failure.ok,false);assert.equal(failure.source,'error');assert.doesNotMatch(failure.message,/saved locally/);
  }
});
test('newsletter actions send the token only in POST body and require the expected server state',async()=>{
  let calls=0;
  const action=createNewsletterActions({post:async(path,body)=>{calls++;assert.equal(path,'/newsletter/confirm');assert.deepEqual(body,{token:'private-token'});return {data:{success:true,status:'Active'}};}});
  assert.equal((await action('confirm','private-token')).ok,true);
  assert.equal((await action('delete','private-token')).ok,false);assert.equal((await action('confirm','')).ok,false);assert.equal(calls,1);
  const wrong=createNewsletterActions({post:async()=>({data:{success:true,status:'Pending'}})});assert.equal((await wrong('confirm','token')).ok,false);
  for(const status of [400,429,503]) {
    const failed=createNewsletterActions({post:async()=>{throw {response:{status}};}});assert.equal((await failed('unsubscribe','token')).ok,false);
  }
  const unsubscribe=createNewsletterActions({post:async()=>({data:{success:true,status:'Unsubscribed'}})});
  assert.equal((await unsubscribe('unsubscribe','token')).ok,true);
});
