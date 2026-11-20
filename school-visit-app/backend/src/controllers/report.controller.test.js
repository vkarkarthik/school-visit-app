import test from "node:test";
import assert from "node:assert/strict";
import { isPlaceholderDots } from "./report.controller.js";

test("isPlaceholderDots catches literal placeholder dot sequences", () => {
  assert.equal(isPlaceholderDots("..."), true);
  assert.equal(isPlaceholderDots("...."), true);
  assert.equal(isPlaceholderDots("   ...   "), true);
  assert.equal(isPlaceholderDots("Action 1: ..."), true);
  assert.equal(isPlaceholderDots("Point 1: ...\nPoint 2: ..."), true);
});

test("isPlaceholderDots does not flag natural sentences with ellipsis", () => {
  assert.equal(isPlaceholderDots("Visited the school... observed class 5 math lesson."), false);
  assert.equal(isPlaceholderDots("Spoke with principal... all textbooks were distributed properly."), false);
  assert.equal(isPlaceholderDots("Normal summary with no dots"), false);
  assert.equal(isPlaceholderDots(""), false);
  assert.equal(isPlaceholderDots(null), false);
  assert.equal(isPlaceholderDots(undefined), false);
});
