import { test } from "node:test";
import assert from "node:assert/strict";
import { findNotes } from "./search.js";

test("find is case-insensitive", () => {
  assert.equal(findNotes([{ id: 1, text: "Buy Milk" }], "milk").length, 1);
});
