import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCheckoutApi} from './checkoutApiCore.js';
import {sanitizeCart} from '../utils/cartData.js';
import {formatPrice} from '../utils/money.js';
test('checkout sends only item IDs/quantities, never old cached prices or customer data',async()=>{
  let payload;
  const api=createCheckoutApi({post:async(path,body)=>{payload={path,body};return {data:{currency:'VND',items:[],checkoutAvailable:false}};}});
  await api.quoteCheckout([{id:'pdf',quantity:2,price:1,title:'Spoof',deliveryType:'PHYSICAL'}]);assert.deepEqual(payload,{path:'/checkout/quote',body:{items:[{productId:'pdf',quantity:2}]}});
  assert.equal((await api.submitCheckout({email:'fixture@example.com'})).ok,false);
  for(const client of [{post:async()=>{throw {response:{data:{code:'CART_CHANGED',unavailableIds:['old']}}};}},{post:async()=>({data:{}})}]) {
    assert.equal((await createCheckoutApi(client).quoteCheckout([{id:'old',quantity:1}])).ok,false);
  }
});
test('legacy cart sanitization tolerates corrupt entries and VND formatting never fabricates invalid prices',()=>{
  assert.deepEqual(sanitizeCart({}),[]);
  const items=sanitizeCart([null,{id:'old',quantity:1,price:12.5},{id:'old',quantity:5},{id:'new',quantity:200,price:99000},{id:'bad',quantity:'2'}]);
  assert.equal(items.length,2);assert.equal(items[0].price,null);assert.equal(items[0].deliveryType,null);assert.equal(items[1].quantity,99);
  assert.equal(formatPrice(null),'—');assert.equal(formatPrice(-1),'—');assert.equal(formatPrice(1.2),'—');assert.match(formatPrice(99000),/99\.000/);assert.doesNotMatch(formatPrice(99000),/\$/);
});
