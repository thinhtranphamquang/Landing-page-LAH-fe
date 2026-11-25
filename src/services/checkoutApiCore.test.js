import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCheckoutApi} from './checkoutApiCore.js';
import {sanitizeCart} from '../utils/cartData.js';
import {formatPrice} from '../utils/money.js';
test('checkout sends only item IDs/quantities, never old cached prices or customer data',async()=>{
  let payload;
  const api=createCheckoutApi({post:async(path,body)=>{payload={path,body};return {data:{currency:'VND',items:[],checkoutAvailable:false}};}});
  await api.quoteCheckout([{id:'pdf',quantity:2,price:1,title:'Spoof',deliveryType:'PHYSICAL'}]);assert.deepEqual(payload,{path:'/checkout/quote',body:{items:[{productId:'pdf',quantity:2}]}});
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

const ORDER={orderId:'7d3f0f5e-6d8e-4a51-9b0f-5c1f3e9a2b10',orderCode:'LAH0123456789',amount:99000,currency:'VND',status:'PENDING_PAYMENT',qrCode:'000201...',bank:{bankCode:'MB',bankName:'MBBank',bankAccount:'0123456789',accountName:'LEE ANH HUY'},transferContent:'LAH0123456789',expiresAt:'2026-11-30T10:15:00.000Z'};
test('submitCheckout sends Idempotency-Key header and never sends prices',async()=>{
  let call;
  const api=createCheckoutApi({post:async(path,body,config)=>{call={path,body,config};return {status:201,data:ORDER};}});
  const result=await api.submitCheckout({items:[{id:'pdf',quantity:2,price:1,title:'Spoof'}],customer:{email:' Fan@Example.com ',fullName:' Fan '},idempotencyKey:'5b8f6c1e-2a4d-4f7a-9c3e-1d2b3a4c5d6e'});
  assert.deepEqual(result,{ok:true,order:{...ORDER,paymentMethod:'VIETQR'}});
  assert.deepEqual(call,{path:'/checkout',body:{items:[{productId:'pdf',quantity:2}],customer:{email:'Fan@Example.com',fullName:'Fan'},acceptTerms:true},config:{headers:{'Idempotency-Key':'5b8f6c1e-2a4d-4f7a-9c3e-1d2b3a4c5d6e'}}});
});
test('maps 503 CHECKOUT_NOT_READY, 409 PHYSICAL_NOT_SUPPORTED, 502 QR_UNAVAILABLE to user messages',async()=>{
  const fail=(status,data)=>createCheckoutApi({post:async()=>{throw {response:{status,data}};}}).submitCheckout({items:[{id:'a',quantity:1}],customer:{email:'a@b.co',fullName:'A'},idempotencyKey:'k'});
  const cases=[[503,{code:'CHECKOUT_NOT_READY'},/not open yet/i],[409,{code:'PHYSICAL_NOT_SUPPORTED'},/digital/i],[502,{code:'QR_UNAVAILABLE'},/No money was taken/i],
    [409,{code:'ORDER_IN_PROGRESS'},/being created/i],[409,{code:'FREE_ORDER_NOT_SUPPORTED'},/no amount/i],[400,{code:'INVALID_CHECKOUT'},/check your details/i]];
  for(const [status,data,message] of cases){const r=await fail(status,data);assert.equal(r.ok,false);assert.equal(r.code,data.code);assert.match(r.message,message);}
  const changed=await fail(409,{code:'CART_CHANGED',unavailableIds:['a']});assert.deepEqual(changed.unavailableIds,['a']);
  const offline=await createCheckoutApi({post:async()=>{throw new Error('Network Error');}}).submitCheckout({items:[{id:'a',quantity:1}],customer:{email:'a@b.co',fullName:'A'},idempotencyKey:'k'});
  assert.equal(offline.ok,false);assert.equal(offline.code,'NETWORK');assert.match(offline.message,/connection/i);
});
test('rejects response whose amount is not a positive integer or without a QR',async()=>{
  for(const bad of [{...ORDER,amount:0},{...ORDER,amount:1.5},{...ORDER,amount:'99000'},{...ORDER,qrCode:''},{...ORDER,currency:'USD'},{...ORDER,orderId:undefined}]){
    const r=await createCheckoutApi({post:async()=>({status:201,data:bad})}).submitCheckout({items:[{id:'a',quantity:1}],customer:{email:'a@b.co',fullName:'A'},idempotencyKey:'k'});
    assert.equal(r.ok,false,JSON.stringify(bad));
  }
});
test('getOrderStatus sends the token as a query param and treats 404 as not found',async()=>{
  let call;
  const api=createCheckoutApi({get:async(path,config)=>{call={path,config};return {data:{status:'PAID',expiresAt:'x',paidAt:'y'}};}});
  assert.deepEqual(await api.getOrderStatus('id/1','tok'),{ok:true,status:'PAID',expiresAt:'x',paidAt:'y'});
  assert.deepEqual(call,{path:'/checkout/orders/id%2F1',config:{params:{token:'tok'}}});
  const missing=await createCheckoutApi({get:async()=>{throw {response:{status:404,data:{code:'ORDER_NOT_FOUND'}}};}}).getOrderStatus('a','b');
  assert.deepEqual(missing,{ok:false,code:'ORDER_NOT_FOUND'});
  const bad=await createCheckoutApi({get:async()=>({data:{status:'WHATEVER'}})}).getOrderStatus('a','b');
  assert.equal(bad.ok,false);
});

test('sepay: submitCheckout sends the chosen paymentMethod and accepts SEPAY orders', async () => {
  let call;
  const api = createCheckoutApi({post: async (path, body, config) => { call = {path, body, config}; return {status: 201, data: {...ORDER, paymentMethod: 'SEPAY'}}; }});
  const r = await api.submitCheckout({items: [{id: 'pdf', quantity: 1}], customer: {email: 'a@b.co', fullName: 'A'}, idempotencyKey: 'k', paymentMethod: 'SEPAY'});
  assert.equal(r.ok, true); assert.equal(r.order.paymentMethod, 'SEPAY');
  assert.equal(call.body.paymentMethod, 'SEPAY');
  const bad = await createCheckoutApi({post: async () => ({status: 201, data: {...ORDER, paymentMethod: 'PAYPAL'}})}).submitCheckout({items: [{id: 'pdf', quantity: 1}], customer: {email: 'a@b.co', fullName: 'A'}, idempotencyKey: 'k'});
  assert.equal(bad.ok, false);
  const unavailable = await createCheckoutApi({post: async () => { throw {response: {status: 409, data: {code: 'PAYMENT_METHOD_UNAVAILABLE'}}}; }}).submitCheckout({items: [{id: 'a', quantity: 1}], customer: {email: 'a@b.co', fullName: 'A'}, idempotencyKey: 'k', paymentMethod: 'SEPAY'});
  assert.equal(unavailable.code, 'PAYMENT_METHOD_UNAVAILABLE'); assert.match(unavailable.message, /another payment method/i);
});

test('submitCheckout sends a trimmed phone only when the buyer typed one', async () => {
  const bodies = [];
  const api = createCheckoutApi({post: async (path, body) => { bodies.push(body); return {status: 201, data: ORDER}; }});
  const base = {items: [{id: 'pdf', quantity: 1}], idempotencyKey: 'k'};
  await api.submitCheckout({...base, customer: {email: 'a@b.co', fullName: 'A', phone: ' 090 123 4567 '}});
  await api.submitCheckout({...base, customer: {email: 'a@b.co', fullName: 'A', phone: '   '}});
  await api.submitCheckout({...base, customer: {email: 'a@b.co', fullName: 'A'}});
  assert.deepEqual(bodies.map(b => b.customer), [
    {email: 'a@b.co', fullName: 'A', phone: '090 123 4567'}, {email: 'a@b.co', fullName: 'A'}, {email: 'a@b.co', fullName: 'A'},
  ]);
});

test('sepay: quote keeps only known payment methods', async () => {
  const api = createCheckoutApi({post: async () => ({data: {currency: 'VND', items: [], checkoutAvailable: true, paymentMethods: [{id: 'VIETQR', label: 'VietQR'}, {id: 'SEPAY', label: 'SePay'}, {id: 'X', label: '<b>'}]}})});
  const r = await api.quoteCheckout([{id: 'a', quantity: 1}]);
  assert.deepEqual(r.quote.paymentMethods, [{id: 'VIETQR', label: 'VietQR'}, {id: 'SEPAY', label: 'SePay'}]);
});

test('quote resolves uploaded product images against the API origin and leaves other URLs alone', async () => {
  const items = [{id: 'a', imageUrl: '/api/media/11111111-1111-4111-8111-111111111111.png'}, {id: 'b', imageUrl: 'https://cdn.example.com/b.jpg'}, {id: 'c', imageUrl: '/assets/c.jpg'}];
  const api = createCheckoutApi({defaults: {baseURL: 'https://api.leeanhhuy.com/api'}, post: async () => ({data: {currency: 'VND', items, checkoutAvailable: true}})});
  const r = await api.quoteCheckout([{id: 'a', quantity: 1}]);
  assert.deepEqual(r.quote.items.map(i => i.imageUrl), ['https://api.leeanhhuy.com/api/media/11111111-1111-4111-8111-111111111111.png', 'https://cdn.example.com/b.jpg', '/assets/c.jpg']);
});
