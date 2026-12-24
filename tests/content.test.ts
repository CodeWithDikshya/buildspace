import assert from "node:assert/strict";
import { test } from "node:test";
import { STARTER_COURSES } from "../content/courses";
import { PROJECTS } from "../content/projects";

test("project slugs are unique and safe in a link", () => {
  const slugs = PROJECTS.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9-]+$/);
});

test("every lesson has text, and every code block is closed", () => {
  for (const course of STARTER_COURSES) {
    for (const lesson of course.lessons) {
      const name = `${course.title}: ${lesson.title}`;
      assert.ok(lesson.content.length > 200, name);
      assert.equal((lesson.content.match(/```/g) ?? []).length % 2, 0, name);
    }
  }
});

test("projects mentioned in lessons exist", () => {
  const titles = PROJECTS.map((p) => p.title);
  for (const course of STARTER_COURSES) {
    for (const lesson of course.lessons) {
      const match = lesson.content.match(/start the (.+) project\./);
      if (match) assert.ok(titles.includes(match[1]), match[1]);
    }
  }
});
