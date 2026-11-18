import test from 'node:test';
import assert from 'node:assert/strict';
import { createContentApi } from './contentApiCore.js';

test('landing sections share concurrent collection requests without sharing pagination', async () => {
  const calls = [];
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  const api = createContentApi({ get: async endpoint => {
    calls.push(endpoint);
    await pending;
    return { data: Array.from({ length: 8 }, (_, i) => ({ id: String(i), title: endpoint, status: 'Published' })) };
  } });
  const feed = api.getNewsCarousel();
  const music = api.getMusic({ pageSize: 4 });
  const video = api.getFeaturedVideo();
  release();
  const results = await Promise.all([feed, music, video]);
  assert.deepEqual(calls.sort(), ['/music', '/news', '/videos']);
  assert.equal(results[0].items.length, 10);
  assert.equal(results[1].items.length, 4);
  assert.equal(results[2].video.id, '0');
});

test('completed and failed requests are revalidated so retries and unpublishing take effect', async () => {
  let response = new Error('offline');
  let calls = 0;
  const api = createContentApi({ get: async () => {
    calls++;
    if (response instanceof Error) throw response;
    return { data: response };
  } });
  const failures = await Promise.all([api.getVideos(), api.getFeaturedVideo()]);
  assert.equal(calls, 1);
  assert.equal(failures[0].source, 'error');
  response = [{ id: 'published', title: 'Video', status: 'Published' }];
  assert.equal((await api.getFeaturedVideo()).video.id, 'published');
  response = [];
  assert.equal((await api.getFeaturedVideo()).video, null);
  assert.equal(calls, 3);
});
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

test('published artwork and independent music destinations survive API mapping', async () => {
  const music = {id:'release',title:'Music',status:'Published',streamUrl:'https://open.spotify.com/track/123',youtubeUrl:'https://youtu.be/SCTmhN9FW-M',shopUrl:'/store',platform:'Spotify'};
  const api = createContentApi({ defaults:{baseURL:'https://api.leeanhhuy.com/api'}, get:async endpoint=>({data:endpoint === '/music' ? [music] : endpoint === '/news' ? [{id:'article',title:'Article',status:'Published',imageUrl:'/api/media/image.webp',summary:'Story'}] : []}) });
  const feed = await api.getNewsCarousel();
  const release = feed.items.find(item=>item.type==='MUSIC');
  assert.equal(release.streamUrl,music.streamUrl);
  assert.equal(release.viewMoreUrl,music.youtubeUrl);
  assert.equal(release.shopUrl,music.shopUrl);
  assert.equal(release.platform,'Spotify');
  assert.equal(feed.items.find(item=>item.type==='NEWS').imageUrl,'https://api.leeanhhuy.com/api/media/image.webp');
  delete music.youtubeUrl;
  assert.equal((await api.getNewsCarousel()).items.find(item=>item.type==='MUSIC').viewMoreUrl,'');
});
