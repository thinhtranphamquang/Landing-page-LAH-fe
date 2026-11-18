import test from 'node:test';
import assert from 'node:assert/strict';
import { createContentApi } from '../services/contentApiCore.js';
test('published video maps private media route to API origin and preserves loop fields', async () => {
  const api = createContentApi({defaults:{baseURL:'https://api.example.com/api'},get:async()=>({data:[{id:'clip',title:'Clip',status:'Published',teaserUrl:'/api/video-media/clip.mp4',teaserStartSeconds:80,teaserEndSeconds:92}]})});
  const {video}=await api.getFeaturedVideo();
  assert.equal(video.teaserUrl,'https://api.example.com/api/video-media/clip.mp4');
  assert.equal(video.teaserStartSeconds,80); assert.equal(video.teaserEndSeconds,92);
});
