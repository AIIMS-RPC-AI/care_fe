import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { FileReadMinimal } from "@/types/files/file";

import { groupFilesByCategory, toggleCompareSelection } from "./galleryGroups";

const file = (
  id: string,
  file_category: string,
  created_date: string,
  is_archived = false,
) =>
  ({
    id,
    file_category,
    created_date,
    is_archived,
  }) as unknown as FileReadMinimal;

describe("groupFilesByCategory", () => {
  it("returns no groups for no files", () => {
    assert.deepEqual(groupFilesByCategory([]), []);
  });

  it("groups by category, newest first, keeping what the server returned", () => {
    const groups = groupFilesByCategory([
      file("a", "oct", "2026-01-01T00:00:00Z"),
      file("b", "perimetry", "2026-03-01T00:00:00Z"),
      file("c", "oct", "2026-02-01T00:00:00Z"),
      file("d", "oct", "2026-04-01T00:00:00Z", true),
    ]);
    assert.deepEqual(
      groups.map((g) => [g.category, g.files.map((f) => f.id)]),
      [
        ["oct", ["d", "c", "a"]],
        ["perimetry", ["b"]],
      ],
    );
  });
});

describe("toggleCompareSelection", () => {
  it("adds, removes and keeps only the two latest picks", () => {
    assert.deepEqual(toggleCompareSelection([], "a"), ["a"]);
    assert.deepEqual(toggleCompareSelection(["a"], "a"), []);
    assert.deepEqual(toggleCompareSelection(["a", "b"], "c"), ["b", "c"]);
  });
});
