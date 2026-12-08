import { test } from "node:test";
import assert from "node:assert/strict";

import { umamiWebsiteId } from "../src/lib/umami-id.ts";

const ID = "34116fd6-dc4a-4c01-bd65-0d5347e63b70";

test("a plain website ID is used as is", () => {
  assert.equal(umamiWebsiteId(ID), ID);
  assert.equal(umamiWebsiteId(`  ${ID}\n`), ID);
});

test("the ID is pulled out of a pasted tracking snippet", () => {
  assert.equal(
    umamiWebsiteId(`<script defer src="https://cloud.umami.is/script.js" data-website-id="${ID}"></script>`),
    ID,
  );
});

test("no ID means no analytics", () => {
  assert.equal(umamiWebsiteId(undefined), null);
  assert.equal(umamiWebsiteId(""), null);
  assert.equal(umamiWebsiteId("not an id"), null);
});
