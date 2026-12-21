import test from "node:test";
import assert from "node:assert/strict";
import { reconcileCart, sanitizeCart } from "./cartData.js";

const stale = [
  { id: "ai-ngo-i-anh-test", title: "Ai Ngoài Anh", type: "Test", price: 2000, imageUrl: "old.webp", deliveryType: "DIGITAL", quantity: 1, shipsOn: "", availabilityNote: "" },
  { id: "ai-ngoai-anh-tab", title: "Ai Ngoai Anh", type: "TAB", price: 150000, imageUrl: "old-tab.png", deliveryType: "DIGITAL", quantity: 2, shipsOn: "", availabilityNote: "" },
];

test("products the server reports as unavailable are removed and reported", () => {
  const { items, removed } = reconcileCart(stale, { ok: false, unavailableIds: ["ai-ngo-i-anh-test"] });
  assert.deepEqual(items.map(item => item.id), ["ai-ngoai-anh-tab"]);
  assert.deepEqual(removed.map(item => item.id), ["ai-ngo-i-anh-test"]);
});

test("a successful quote refreshes physical product details and keeps the cart quantity", () => {
  const quote = { ok: true, quote: { items: [{ id: "ai-ngoai-anh-tab", title: "Ai Ngoài Anh", type: "Book", price: 200000, imageUrl: "new.png", deliveryType: "PHYSICAL", quantity: 1, lineTotal: 200000 }] } };
  const { items, removed } = reconcileCart([stale[1]], quote);
  assert.deepEqual(removed, []);
  assert.equal(items[0].title, "Ai Ngoài Anh");
  assert.equal(items[0].type, "Book");
  assert.equal(items[0].deliveryType, "PHYSICAL");
  assert.equal(items[0].price, 200000);
  assert.equal(items[0].imageUrl, "new.png");
  assert.equal(items[0].quantity, 2);
});

test("a quote identifying a digital product reduces its cart quantity from two to one", () => {
  const stored = { ...stale[1], deliveryType: null };
  const quote = { ok: true, quote: { items: [{ id: stored.id, deliveryType: "DIGITAL", quantity: 1 }] } };
  const [item] = reconcileCart([stored], quote).items;
  assert.equal(item.deliveryType, "DIGITAL");
  assert.equal(item.quantity, 1);
});

test("loading a legacy cart limits digital downloads to one", () => {
  const items = sanitizeCart([
    { id: "pdf", deliveryType: "DIGITAL", quantity: 99 },
    { id: "book", deliveryType: "PHYSICAL", quantity: 2 },
    { id: "unknown", deliveryType: null, quantity: 3 },
  ]);
  assert.deepEqual(items.map(item => item.quantity), [1, 2, 3]);
});

test("network or server errors leave the cart untouched", () => {
  for (const result of [{ ok: false, unavailableIds: [] }, { ok: false }, null]) {
    const { items, removed } = reconcileCart(stale, result);
    assert.equal(items, stale);
    assert.deepEqual(removed, []);
  }
});

test("bad values in a quote never overwrite the stored ones", () => {
  const quote = { ok: true, quote: { items: [{ id: "ai-ngoai-anh-tab", title: 5, price: -1, imageUrl: "", deliveryType: "BOX" }] } };
  const [item] = reconcileCart([stale[1]], quote).items;
  assert.equal(item.title, "Ai Ngoai Anh");
  assert.equal(item.price, 150000);
  assert.equal(item.imageUrl, "old-tab.png");
  assert.equal(item.deliveryType, "DIGITAL");
  assert.equal(item.quantity, 1);
});
