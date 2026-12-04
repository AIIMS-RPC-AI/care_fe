import { useTranslation } from "react-i18next";

import { Checkbox } from "@/components/ui/checkbox";

import { QuestionnaireResponse } from "@/types/questionnaire/questionnaireResponse";

/** Structured types whose record the backend marks along with its response
 *  (`STRUCTURED_ENTERED_IN_ERROR` in care's questionnaire_response viewset). */
const CASCADED_TYPES = new Set([
  "diagnosis",
  "symptom",
  "allergy_intolerance",
  "medication_request",
  "procedure",
]);

export function linkedRecordType(response: QuestionnaireResponse) {
  return Object.keys(response.structured_responses ?? {})[0] ?? "";
}

/** Whether marking this sibling response also marks the record it created. */
export function marksRecord(response: QuestionnaireResponse) {
  const type = linkedRecordType(response);
  const link =
    response.structured_responses?.[
      type as keyof typeof response.structured_responses
    ];
  return CASCADED_TYPES.has(type) && link?.submit_type === "CREATE";
}

/**
 * The records saved in the same submission as a note, with the choice to mark
 * them entered in error too. Listed by type and count; a type the backend
 * does not void says so, so the dialog never claims more than happens.
 */
export function LinkedRecordsChoice({
  siblings,
  checked,
  onCheckedChange,
}: {
  siblings: QuestionnaireResponse[];
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const { t } = useTranslation();
  const counts = new Map<string, { count: number; marks: boolean }>();
  for (const sibling of siblings) {
    const type = linkedRecordType(sibling);
    const entry = counts.get(type) ?? { count: 0, marks: true };
    counts.set(type, {
      count: entry.count + 1,
      marks: entry.marks && marksRecord(sibling),
    });
  }
  // Spans, not div/ul: the confirm dialog renders its description in a <p>.
  return (
    <span className="mt-3 block space-y-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-gray-900">
      <span className="block font-medium">
        {t("vg_eie_linked_records_title")}
      </span>
      {[...counts].map(([type, { count, marks }]) => (
        <span key={type} className="block pl-2">
          {"• "}
          {t(`structured_type__${type}`, { defaultValue: type })} ({count})
          {!marks && (
            <span className="text-gray-600">
              {" "}
              {t("vg_eie_record_unchanged")}
            </span>
          )}
        </span>
      ))}
      <span className="block text-gray-600">
        {t("vg_eie_linked_records_not_included")}
      </span>
      <label className="flex items-center gap-2">
        <Checkbox
          checked={checked}
          onCheckedChange={(value) => onCheckedChange(value === true)}
        />
        {t("vg_eie_mark_linked_records")}
      </label>
    </span>
  );
}
