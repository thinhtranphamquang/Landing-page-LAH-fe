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
