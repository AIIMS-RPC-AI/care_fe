import assert from "node:assert/strict";
import { test } from "node:test";

import type { ObservationListRead } from "@/types/emr/observation/observation";

import { pivotObservations } from "./pivotObservations";

const od = { system: "http://loinc.org", code: "79892-6", display: "OD" };
const os = { system: "http://loinc.org", code: "79893-4", display: "OS" };

const obs = (
  code: typeof od,
  at: string,
  value: string,
  questionnaire_response?: string,
) =>
  ({
    id: `${code.code}-${at}`,
    questionnaire_response,
    main_code: code,
    effective_datetime: at,
    value: { value },
  }) as unknown as ObservationListRead;

test("groups identical timestamps, newest first", () => {
  const rows = pivotObservations(
    [
      obs(od, "2026-11-20T10:00:00Z", "22"),
      obs(os, "2026-11-20T10:00:00Z", "30"),
      obs(od, "2026-12-04T09:00:00Z", "18"),
      obs(os, "2026-12-04T09:00:00Z", "24"),
    ],
    [od, os],
  );
  assert.deepEqual(
    rows.map((r) => r.effectiveDatetime),
    ["2026-12-04T09:00:00Z", "2026-11-20T10:00:00Z"],
  );
  assert.equal(rows[0].cells["79892-6"].value.value, "18");
  assert.equal(rows[0].cells["79893-4"].value.value, "24");
});

test("missing cell is absent; unknown codes and empty input are ignored", () => {
  const rows = pivotObservations(
    [
      obs(od, "2026-12-04T09:00:00Z", "18"),
      { ...obs(os, "2026-12-04T09:00:00Z", "1"), main_code: null },
    ],
    [od, os],
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].cells["79893-4"], undefined);
  assert.deepEqual(pivotObservations([], [od]), []);
});

test("one response with microsecond-apart codes is one row at the earliest time", () => {
  const rows = pivotObservations(
    [
      obs(os, "2026-12-04T09:00:00.000900Z", "24", "resp-1"),
      obs(od, "2026-12-04T09:00:00.000100Z", "18", "resp-1"),
    ],
    [od, os],
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].effectiveDatetime, "2026-12-04T09:00:00.000100Z");
  assert.equal(rows[0].cells["79892-6"].value.value, "18");
  assert.equal(rows[0].cells["79893-4"].value.value, "24");
});

test("same minute but different responses stay separate", () => {
  const rows = pivotObservations(
    [
      obs(od, "2026-12-04T09:00:10Z", "18", "resp-1"),
      obs(od, "2026-12-04T09:00:40Z", "20", "resp-2"),
    ],
    [od, os],
  );
  assert.equal(rows.length, 2);
});

test("without a response id, readings in the same minute group together", () => {
  const rows = pivotObservations(
    [
      obs(od, "2026-12-04T09:00:10.1Z", "18"),
      obs(os, "2026-12-04T09:00:10.9Z", "24"),
      obs(od, "2026-12-04T09:01:00Z", "20"),
    ],
    [od, os],
  );
  assert.equal(rows.length, 2);
  assert.equal(rows[1].effectiveDatetime, "2026-12-04T09:00:10.1Z");
});
