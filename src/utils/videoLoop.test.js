import test from 'node:test';
import assert from 'node:assert/strict';
import { getVideoLoopBounds } from './videoLoop.js';
import { createContentApi } from '../services/contentApiCore.js';
test('landing uses selected seconds, defaults old records to short preview and rejects invalid bounds', () => {
  assert.deepEqual(getVideoLoopBounds(80,92,120), { start:80,end:92 });
  assert.deepEqual(getVideoLoopBounds(null,null,120), { start:0,end:15 });
  assert.deepEqual(getVideoLoopBounds(undefined,undefined,8), { start:0,end:8 });
  for (const values of [[10,20,15],[10,9,30],[0,70,120],[null,10,20],[-1,10,20],[0,10,Infinity]]) assert.equal(getVideoLoopBounds(...values),null);
});
test('published video maps private media route to API origin and preserves loop fields', async () => {
  const api = createContentApi({defaults:{baseURL:'https://api.example.com/api'},get:async()=>({data:[{id:'clip',title:'Clip',status:'Published',teaserUrl:'/api/video-media/clip.mp4',teaserStartSeconds:80,teaserEndSeconds:92}]})});
  const {video}=await api.getFeaturedVideo();
  assert.equal(video.teaserUrl,'https://api.example.com/api/video-media/clip.mp4');
  assert.equal(video.teaserStartSeconds,80); assert.equal(video.teaserEndSeconds,92);
});
