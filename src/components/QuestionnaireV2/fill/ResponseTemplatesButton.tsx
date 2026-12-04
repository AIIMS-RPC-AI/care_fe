import { useQuery } from "@tanstack/react-query";
import { useStore } from "jotai";
import { FileText } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useFormRenderer } from "@/components/QuestionnaireV2/form/FormContext";
import { responsesAtom } from "@/components/QuestionnaireV2/form/engine/store";

import query from "@/Utils/request/query";
import type { QuestionnaireResponseTemplateReadSpec } from "@/types/questionnaire/questionnaireResponseTemplate";
import { questionnaireResponseTemplateApi } from "@/types/questionnaire/questionnaireResponseTemplateApi";

import { CopyLastReviewDialog } from "./CopyLastReviewDialog";
import { SaveResponseTemplateDialog } from "./SaveResponseTemplateDialog";
import {
  applyCopiedResponses,
  canCopyLast,
  copyLastResponses,
  type CopiedResponses,
} from "./copyLast";
import {
  buildReviewRows,
  selectCopiedResponses,
  type CopyReviewRow,
} from "./copyLastReview";
import {
  storedAnswersFromTemplate,
  templateAnswersFromResponses,
} from "./responseTemplate";

/**
 * Whole-note templates for this form: apply a saved one through the Copy
 * Last review dialog, or save the current answers as a new one. Rendered
 * inside the form's provider, so it reads and writes that form's store.
 */
export function ResponseTemplatesButton({
  facilityId,
}: {
  facilityId: string | undefined;
}) {
  const { t } = useTranslation();
  const store = useStore();
  const { questionnaire, frozen } = useFormRenderer();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveAnswers, setSaveAnswers] = useState<
    ReturnType<typeof templateAnswersFromResponses>
  >([]);
  const [review, setReview] = useState<{
    name: string;
    copy: CopiedResponses;
    rows: CopyReviewRow[];
  } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: [
      "questionnaire_response_templates",
      questionnaire.id,
      facilityId,
    ],
    queryFn: query(questionnaireResponseTemplateApi.list, {
      queryParams: {
        // The id, not the slug: personal forms share slugs across doctors.
        questionnaire: questionnaire.id,
        key_filter: "questionnaire",
        facility: facilityId ?? "",
        limit: 50,
      },
    }),
    enabled: open && !!facilityId,
  });

  if (!facilityId || !canCopyLast(questionnaire.questions)) return null;

  const choose = (template: QuestionnaireResponseTemplateReadSpec) => {
    const stored = storedAnswersFromTemplate(
      template.template_data.questionnaire,
    );
    const copy = copyLastResponses(questionnaire.questions, stored);
    if (!copy.copied) {
      toast.info(
        t("response_template_nothing_to_apply", { name: template.name }),
      );
      return;
    }
    setReview({
      name: template.name,
      copy,
      rows: buildReviewRows(
        questionnaire.questions,
        copy.responses,
        stored,
        null,
      ),
    });
  };

  const applySelected = (selectedIds: ReadonlySet<string>, append: boolean) => {
    if (!review) return;
    setReview(null);
    if (frozen) return;
    const picked = selectCopiedResponses(review.copy.responses, selectedIds);
    if (append) {
      const live = store.get(responsesAtom);
      for (const [id, response] of Object.entries(picked)) {
        const existing = live[id]?.sub_results;
        if (existing?.length && response.sub_results) {
          picked[id] = {
            ...response,
            sub_results: [...existing, ...response.sub_results],
          };
        }
      }
    }
    const undo = applyCopiedResponses(store, picked);
    toast.success(t("response_template_applied", { name: review.name }), {
      action: { label: t("undo"), onClick: undo },
      duration: 10_000,
    });
  };

  const startSave = () => {
    const current = templateAnswersFromResponses(
      questionnaire.questions,
      store.get(responsesAtom),
    );
    if (!current.length) {
      toast.info(t("response_template_nothing_to_save"));
      return;
    }
    setSaveAnswers(current);
    setSaving(true);
  };

  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" disabled={frozen}>
            <FileText className="size-4" />
            {t("templates")}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="max-h-80 overflow-y-auto">
          {isLoading ? (
            <DropdownMenuItem disabled>
              {t("loading_templates")}
            </DropdownMenuItem>
          ) : !data?.results.length ? (
            <DropdownMenuItem disabled>
              {t("response_template_none")}
            </DropdownMenuItem>
          ) : (
            data.results.map((template) => (
              <DropdownMenuItem
                key={template.id}
                onSelect={() => choose(template)}
              >
                {template.name}
              </DropdownMenuItem>
            ))
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={startSave}>
            {t("save_as_template")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {review && !frozen && (
        <CopyLastReviewDialog
          rows={review.rows}
          title={t("apply_template_review_title")}
          description={t("apply_template_review_help", { name: review.name })}
          appendableIds={
            new Set(
              review.rows
                .filter(
                  (row) =>
                    row.groupRows &&
                    store.get(responsesAtom)[row.questionId]?.sub_results
                      ?.length,
                )
                .map((row) => row.questionId),
            )
          }
          onApply={applySelected}
          onCancel={() => setReview(null)}
        />
      )}
      {saving && (
        <SaveResponseTemplateDialog
          questionnaireId={questionnaire.id}
          facilityId={facilityId}
          answers={saveAnswers}
          onClose={() => setSaving(false)}
        />
      )}
    </>
  );
}
