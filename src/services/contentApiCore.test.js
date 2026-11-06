import test from 'node:test';
import assert from 'node:assert/strict';
import { createContentApi } from './contentApiCore.js';
test('CMS empty/error responses never restore curated content', async () => {
  for (const client of [{get:async()=>({data:[]})},{get:async()=>{throw new Error('offline');}},{get:async()=>({data:{unexpected:true}})}]) {
    const api=createContentApi(client);
    assert.deepEqual((await api.getNewsCarousel()).items,[]);
    assert.equal((await api.getFeaturedVideo()).video,null);
  }
});
test('CMS feed keeps content types, sorts dates, limits to 10 and ignores drafts',async()=>{
  const api=createContentApi({get:async endpoint=>({data:Array.from({length:6},(_,i)=>({id:String(i),title:endpoint+i,status:i===0?'Draft':'Published',date:`2026-11-${String(i+1).padStart(2,'0')}`,url:'https://example.com',streamUrl:'https://example.com',videoUrl:'https://youtu.be/dQw4w9WgXcQ'}))})});
  const result=await api.getNewsCarousel();assert.equal(result.items.length,10);assert.equal(result.items[0].date,'2026.11.06');
  assert.ok(result.items.every(item=>!item.id.endsWith('-0')));assert.equal(new Set(result.items.map(item=>item.type)).size,3);
});
