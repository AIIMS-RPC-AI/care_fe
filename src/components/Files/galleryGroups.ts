import type { FileReadMinimal } from "@/types/files/file";

export interface GalleryGroup {
  category: string;
  files: FileReadMinimal[];
}

const byNewest = (a: FileReadMinimal, b: FileReadMinimal) =>
  Date.parse(b.created_date) - Date.parse(a.created_date);

/**
 * Groups files by category for the gallery. Files inside a group, and the
 * groups themselves (by their newest file), are ordered newest first.
 * Which files appear (e.g. archived or not) is the server filter's job.
 */
export function groupFilesByCategory(files: FileReadMinimal[]): GalleryGroup[] {
  const groups = new Map<string, FileReadMinimal[]>();
  for (const file of files) {
    const list = groups.get(file.file_category) ?? [];
    list.push(file);
    groups.set(file.file_category, list);
  }
  return [...groups.entries()]
    .map(([category, list]) => ({ category, files: list.sort(byNewest) }))
    .sort((a, b) => byNewest(a.files[0], b.files[0]));
}

/** Adds `id` to the selection, or removes it; a third pick drops the oldest. */
export function toggleCompareSelection(
  selected: string[],
  id: string,
  max = 2,
): string[] {
  if (selected.includes(id)) return selected.filter((s) => s !== id);
  return [...selected, id].slice(-max);
}
