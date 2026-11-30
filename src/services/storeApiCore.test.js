import test from "node:test";
import assert from "node:assert/strict";
import { createStoreApi } from "./storeApiCore.js";

test("empty categories/products are valid API results", async () => {
  const api=createStoreApi({get: async()=>({data:[]})});
  assert.deepEqual((await api.getCategories()).categories,[]);
  const result=await api.getProducts();
  assert.equal(result.source,"api");assert.deepEqual(result.items,[]);assert.equal(result.pagination.hasMore,false);
});
test("network failure never returns bundled sample products", async () => {
  const api=createStoreApi({get: async()=>{throw Error("offline");}});
  assert.equal((await api.getProducts()).source,"error");
  assert.deepEqual((await api.getProducts()).items,[]);
  assert.equal((await api.getProductById("pre-prema-vinyl")).product,null);
  assert.deepEqual((await api.getCategories()).categories,[]);
});
test("404 product differs from network/server failure",async()=>{
  for(const status of [404,500]) {
    const result=await createStoreApi({get:async()=>{throw {response:{status}};}}).getProductById("deleted");
    assert.equal(result.source,status===404?"not-found":"error");assert.equal(result.product,null);
  }
});
test("array pagination slices once and stops at last page",async()=>{
  const data=Array.from({length:7},(_,i)=>({product_id:`p-${i}`,price:"1.20"}));
  const api=createStoreApi({get:async()=>({data})});
  assert.equal((await api.getProducts()).items.length,6);
  const last=await api.getProducts({page:2});
  assert.equal(last.items.length,1);assert.equal(last.pagination.hasMore,false);
});
test("uploaded product images resolve against the API origin, other URLs stay as-is", async () => {
  const rows=[{product_id:"up",image_url:"/api/media/11111111-1111-4111-8111-111111111111.png"},{product_id:"ext",image_url:"https://cdn.example.com/a.png"},{product_id:"local",image_url:"/images/cover.jpg"}];
  const client={defaults:{baseURL:"https://api.example.com/api"},get:async(endpoint)=>({data:endpoint==="/products"?rows:rows[0]})};
  const api=createStoreApi(client);
  assert.deepEqual((await api.getProducts({pageSize:10})).items.map(item=>item.imageUrl),
    ["https://api.example.com/api/media/11111111-1111-4111-8111-111111111111.png","https://cdn.example.com/a.png","/images/cover.jpg"]);
  assert.equal((await api.getProductById("up")).product.imageUrl,"https://api.example.com/api/media/11111111-1111-4111-8111-111111111111.png");
});
test("absolute public CDN product images pass through unchanged",async()=>{
  const cdn="https://abcdefgh.supabase.co/storage/v1/object/public/lah-public-media/11111111-1111-1111-1111-111111111111.webp";
  const api=createStoreApi({defaults:{baseURL:"https://api.example.test/api"},get:async()=>({data:[{product_id:"p-1",price:"1.20",image_url:cdn},{product_id:"p-2",price:"1.20",image_url:"/api/media/abc"}]})});
  const {items}=await api.getProducts();
  assert.equal(items[0].imageUrl,cdn);
  assert.equal(items[1].imageUrl,"https://api.example.test/api/media/abc");
});
test("active categories hide categories without products", async () => {
  const api = createStoreApi({ get: async (url) => ({ data: url === "/categories"
    ? [{ category_id: "merch", label: "MERCH" }, { category_id: "music", label: "MUSIC" }]
    : [{ product_id: "ai-ngoai-anh-tab", category_id: "music", price: "200000.00" }] }) });
  const result = await api.getActiveCategories();
  assert.equal(result.source, "api");
  assert.deepEqual(result.categories.map(category => category.id), ["music"]);
});
test("active categories keep every category when products cannot be read", async () => {
  const api = createStoreApi({ get: async (url) => {
    if (url === "/categories") return { data: [{ category_id: "merch" }, { category_id: "music" }] };
    throw Error("offline");
  } });
  assert.deepEqual((await api.getActiveCategories()).categories.map(category => category.id), ["merch", "music"]);
});
test("active categories report a categories failure as an error", async () => {
  const result = await createStoreApi({ get: async () => { throw Error("offline"); } }).getActiveCategories();
  assert.equal(result.source, "error"); assert.deepEqual(result.categories, []);
});
