import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { repoIsPublic } from "../lib/github";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const repo = "https://github.com/me/app";
const answerWith = (status: number) => {
  globalThis.fetch = async () => new Response(null, { status });
};

test("rejects a repo only when GitHub says it doesn't exist", async () => {
  answerWith(200);
  assert.equal(await repoIsPublic(repo), true);
  answerWith(404);
  assert.equal(await repoIsPublic(repo), false);
});

test("doesn't block learners when GitHub is limiting requests or down", async () => {
  answerWith(403);
  assert.equal(await repoIsPublic(repo), true);
  globalThis.fetch = async () => {
    throw new Error("offline");
  };
  assert.equal(await repoIsPublic(repo), true);
});
