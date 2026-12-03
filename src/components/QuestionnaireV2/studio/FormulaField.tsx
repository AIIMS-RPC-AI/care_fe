import { useTranslation } from "react-i18next";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  FormulaError,
  parseFormula,
} from "@/components/QuestionnaireV2/shared/formula";
import { flattenQuestions } from "@/components/QuestionnaireV2/shared/questionTree";

import { Question } from "@/types/questionnaire/question";

interface FormulaFieldProps {
  question: Question;
  allQuestions: Question[];
  onChange: (patch: Partial<Question>) => void;
}

/** Authoring input for a calculated question's `formula`, validated with the
 *  renderer's own parser so what passes here is what the form evaluates. */
export function FormulaField({
  question,
  allQuestions,
  onChange,
}: FormulaFieldProps) {
  const { t } = useTranslation();
  const formula = question.formula ?? "";

  let error: string | undefined;
  if (formula.trim()) {
    try {
      const { refs } = parseFormula(formula);
      const known = new Set(
        flattenQuestions(allQuestions).map((item) => item.question.link_id),
      );
      const unknown = refs.filter((ref) => !known.has(ref));
      if (refs.includes(question.link_id)) error = t("formula_self_reference");
      else if (unknown.length)
        error = t("formula_unknown_link_id", { ids: unknown.join(", ") });
    } catch (e) {
      if (!(e instanceof FormulaError)) throw e;
      error = t("formula_parse_error", { message: e.message });
    }
  }

  const id = `question-formula-${question.id}`;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{t("formula")}</Label>
      <p className="text-sm text-gray-500">{t("formula_hint")}</p>
      <Input
        id={id}
        value={formula}
        placeholder={t("formula_placeholder")}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => onChange({ formula: e.target.value || undefined })}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
