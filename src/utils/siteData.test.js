import test from "node:test";
import assert from "node:assert/strict";
import { navItems } from "./siteData.js";

test("public navigation keeps the approved five landing sections", () => {
  assert.deepEqual(
    navItems.map((item) => item.label),
    ["NEWS", "MUSIC", "VIDEO", "NEWSLETTER", "STORE"],
  );
});
