import { test } from "node:test";
import assert from "node:assert/strict";
import { blindSource } from "../src/extract.mjs";

test("blindSource strips other vendors' model names from comments", () => {
  assert.equal(blindSource("<!-- built with GPT-6 -->x/* kimi */"), "x");
  assert.equal(blindSource("<!-- Grok made this -->a<!-- qwen3 -->b/* DeepSeek V4 */c/* gemini */d"), "abcd");
  assert.equal(blindSource('<meta name="generator" content="anything">y'), "y");
});

test("blindSource keeps ordinary comments", () => {
  assert.equal(blindSource("<!-- layout -->/* grid */z"), "<!-- layout -->/* grid */z");
});
