export const MAX_PDF_BYTES = 20 * 1024 * 1024;

/** Client-side check of the chosen PDF; returns the failing rule, if any. */
export function validatePdfFile(file: {
  size: number;
  type: string;
}): "not_pdf" | "too_large" | null {
  if (file.type !== "application/pdf") return "not_pdf";
  if (file.size > MAX_PDF_BYTES) return "too_large";
  return null;
}
