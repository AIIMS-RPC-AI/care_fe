import { CombinedDatePicker } from "@/components/ui/combined-date-picker";
import { PartialDateInput } from "@/components/ui/partial-date-input";

import { RendererInputProps } from "@/components/QuestionnaireV2/form/engine/questionTypeRegistry";
import { useQuestionResponse } from "@/components/QuestionnaireV2/form/engine/store";

import dayjs from "@/Utils/dayjs";

import { QuestionInputGroup } from "./QuestionInputGroup";
import { replaceEntryAt } from "./withEntryAt";

const PRECISIONS = ["day", "month", "year"] as const;

export function DateInput({
  question,
  disabled,
  labelId,
  errorId,
  valueIndex,
}: RendererInputProps) {
  const [response, updateResponse] = useQuestionResponse(question.id);
  const entry = response?.values[valueIndex ?? 0];
  const value = entry?.type === "date" ? entry.value : undefined;

  const handleChange = (date: Date | string | undefined) => {
    updateResponse({
      values: replaceEntryAt(
        response?.values,
        valueIndex,
        { type: "date", value: date },
        date === undefined,
      ),
    });
  };

  return (
    // The picker trigger takes no aria props, so the group carries the label.
    <QuestionInputGroup
      labelId={labelId}
      required={question.required}
      errorId={errorId}
    >
      {question.styling_metadata?.vg_control === "vg_partial_date" ? (
        // A full day is held as a Date like any date answer; a partial one
        // ("2019", "2019-03") as the string it is saved as.
        <PartialDateInput
          precisions={PRECISIONS}
          value={
            value instanceof Date ? dayjs(value).format("YYYY-MM-DD") : value
          }
          onValueChange={(next) =>
            handleChange(
              next?.length === 10 ? new Date(`${next}T00:00:00`) : next,
            )
          }
          disabled={disabled}
        />
      ) : (
        <CombinedDatePicker
          value={value instanceof Date ? value : undefined}
          onChange={handleChange}
          allowClear
          disabled={disabled}
          buttonClassName="border-gray-300 shadow-none"
        />
      )}
    </QuestionInputGroup>
  );
}
