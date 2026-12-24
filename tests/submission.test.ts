import assert from "node:assert/strict";
import { test } from "node:test";
import { parseGitHubRepo, validateSubmission } from "../lib/submission";

test("reads the owner and repo from any link into a GitHub repo", () => {
  const expected = { owner: "me", repo: "my.app" };
  assert.deepEqual(parseGitHubRepo("https://github.com/me/my.app"), expected);
  assert.deepEqual(parseGitHubRepo("https://github.com/me/my.app.git"), expected);
  assert.deepEqual(
    parseGitHubRepo("https://www.github.com/me/my.app/tree/main/src"),
    expected
  );
});

test("rejects links that aren't GitHub repos", () => {
  for (const url of [
    "",
    "github.com/me/app",
    "https://github.com/me",
    "https://github.com.evil.example/me/app",
    "https://evil.example/github.com/me/app",
    "javascript:alert(1)//github.com/me/app",
  ]) {
    assert.equal(parseGitHubRepo(url), null, url);
  }
});

test("cleans up a valid submission", () => {
  assert.deepEqual(
    validateSubmission({
      repoUrl: " https://github.com/me/app/issues ",
      liveUrl: "",
      notes: "  Learned flexbox ",
    }),
    {
      data: {
        repoUrl: "https://github.com/me/app",
        liveUrl: null,
        notes: "Learned flexbox",
      },
    }
  );
});

test("explains what is wrong, field by field", () => {
  const result = validateSubmission({
    repoUrl: "nope",
    liveUrl: "javascript:alert(1)",
    notes: "x".repeat(501),
  });
  assert.ok("errors" in result);
  assert.deepEqual(Object.keys(result.errors), ["repoUrl", "liveUrl", "notes"]);
});

test("copes with a missing or malformed body", () => {
  for (const body of [null, undefined, "text", 5, []]) {
    assert.ok("errors" in validateSubmission(body));
  }
});
