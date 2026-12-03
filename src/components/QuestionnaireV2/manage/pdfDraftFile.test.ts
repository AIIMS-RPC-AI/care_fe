import assert from "node:assert/strict";
import { test } from "node:test";

import { MAX_PDF_BYTES, validatePdfFile } from "./pdfDraftFile";

test("validatePdfFile", () => {
  const pdf = "application/pdf";
  assert.equal(validatePdfFile({ size: 1, type: pdf }), null);
  assert.equal(validatePdfFile({ size: MAX_PDF_BYTES, type: pdf }), null);
  assert.equal(
    validatePdfFile({ size: MAX_PDF_BYTES + 1, type: pdf }),
    "too_large",
  );
  assert.equal(validatePdfFile({ size: 0, type: "image/png" }), "not_pdf");
});
