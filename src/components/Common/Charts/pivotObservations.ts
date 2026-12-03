import type { Code } from "@/types/base/code/code";
import type { ObservationListRead } from "@/types/emr/observation/observation";

export interface PivotRow {
  effectiveDatetime: string;
  /** Keyed by code; a code with no reading at this time has no entry. */
  cells: Record<string, ObservationListRead>;
}

/**
 * Group key: the questionnaire response when present (CARE stamps each observation of one
 * submission with its own `now()`, microseconds apart), else the timestamp truncated to the
 * minute. Prefixed so a response id never collides with a minute key.
 */
const groupKey = (o: ObservationListRead) => {
  if (o.questionnaire_response) return `r:${o.questionnaire_response}`;
  const t = new Date(o.effective_datetime);
  return `t:${Number.isNaN(t.getTime()) ? o.effective_datetime : t.toISOString().slice(0, 16)}`;
};

/** Date parses to ms only; API timestamps carry microseconds, so ties compare as strings. */
const isEarlier = (a: string, b: string) => {
  const d = new Date(a).getTime() - new Date(b).getTime();
  return d === 0 ? a < b : d < 0;
};

/**
 * Pivots long-format observations into one row per questionnaire response (or per minute when
 * the response is unknown), newest first. A row's time is the earliest in its group.
 * Observations whose code is not in `codes` are dropped; a row's missing cell is simply absent
 * from `cells`. If two readings of one code fall in one group, the first one wins.
 */
export const pivotObservations = (
  observations: ObservationListRead[],
  codes: Code[],
): PivotRow[] => {
  const wanted = new Set(codes.map((c) => c.code));
  const rows = new Map<string, PivotRow>();
  for (const observation of observations) {
    const code = observation.main_code?.code;
    if (!code || !wanted.has(code)) continue;
    const key = groupKey(observation);
    const row = rows.get(key) ?? {
      effectiveDatetime: observation.effective_datetime,
      cells: {},
    };
    if (isEarlier(observation.effective_datetime, row.effectiveDatetime))
      row.effectiveDatetime = observation.effective_datetime;
    row.cells[code] ??= observation;
    rows.set(key, row);
  }
  return [...rows.values()].sort(
    (a, b) =>
      new Date(b.effectiveDatetime).getTime() -
      new Date(a.effectiveDatetime).getTime(),
  );
};
