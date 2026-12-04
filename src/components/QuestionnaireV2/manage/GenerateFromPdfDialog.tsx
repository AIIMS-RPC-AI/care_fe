import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  ImportedQuestionnaire,
  parseQuestionnaireImport,
} from "@/components/QuestionnaireV2/shared/questionnaireImport";

import mutate from "@/Utils/request/mutate";
import { HTTPError } from "@/Utils/request/types";
import aiDraftApi, {
  QuestionnaireAiDraftResponse,
} from "@/types/questionnaire/aiDraftApi";
import { QuestionnaireScope } from "@/types/questionnaire/questionnaire";

import { validatePdfFile } from "./pdfDraftFile";

interface GenerateFromPdfDialogProps {
  scope: QuestionnaireScope;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Receives the parsed draft; the caller opens it through the import flow. */
  onGenerated: (draft: ImportedQuestionnaire) => void;
}

/** Uploads a blank paper form PDF to the AI endpoint and returns a draft for review. */
export function GenerateFromPdfDialog({
  scope,
  open,
  onOpenChange,
  onGenerated,
}: GenerateFromPdfDialogProps) {
  const { t } = useTranslation();
  const [file, setFile] = useState<File>();
  const [title, setTitle] = useState("");
  const [blankConfirmed, setBlankConfirmed] = useState(false);
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<{
    draft: ImportedQuestionnaire;
    response: QuestionnaireAiDraftResponse;
  }>();

  const { mutate: generate, isPending } = useMutation({
    mutationFn: mutate(aiDraftApi.generateDraft, { silent: true }),
    onSuccess: (response: QuestionnaireAiDraftResponse) => {
      const draft = parseQuestionnaireImport(response.questionnaire);
      if (!draft) {
        setError(t("generate_from_pdf_invalid_draft"));
        return;
      }
      if (response.warnings.length === 0) {
        onGenerated(draft);
        return;
      }
      setResult({ draft, response });
    },
    onError: (err) => {
      const detail = err instanceof HTTPError ? err.cause?.detail : undefined;
      setError(
        typeof detail === "string" ? detail : t("generate_from_pdf_failed"),
      );
    },
  });

  const onFileChange = (selected?: File) => {
    setError(undefined);
    setFile(undefined);
    if (!selected) return;
    const problem = validatePdfFile(selected);
    if (problem === "not_pdf") setError(t("generate_from_pdf_not_pdf"));
    else if (problem === "too_large")
      setError(t("generate_from_pdf_too_large"));
    else setFile(selected);
  };

  const onGenerate = () => {
    if (!file) return;
    setError(undefined);
    const body = new FormData();
    body.append("file", file);
    body.append("blank_confirmed", "true");
    if (scope.facilityId) body.append("facility", scope.facilityId);
    if (title.trim()) body.append("title", title.trim());
    generate(body);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("generate_from_pdf")}</DialogTitle>
          <DialogDescription>
            {t("generate_from_pdf_description")}
          </DialogDescription>
        </DialogHeader>
        {result ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">
                {t("generate_from_pdf_warnings")}
              </p>
              <ul className="list-disc pl-5 text-sm">
                {result.response.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-gray-500">
              {t("generate_from_pdf_generated_by", {
                provider: result.response.provider,
                model: result.response.model,
              })}
            </p>
            <DialogFooter>
              <Button onClick={() => onGenerated(result.draft)}>
                {t("continue")}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <p
              role="note"
              className="rounded-md border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-900"
            >
              {t("generate_from_pdf_notice")}
            </p>
            <div className="space-y-2">
              <Label htmlFor="questionnaire-pdf-file">
                {t("generate_from_pdf_file")}
              </Label>
              <Input
                id="questionnaire-pdf-file"
                type="file"
                accept="application/pdf"
                disabled={isPending}
                onChange={(event) => onFileChange(event.target.files?.[0])}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="questionnaire-pdf-title">
                {t("generate_from_pdf_title_optional")}
              </Label>
              <Input
                id="questionnaire-pdf-title"
                value={title}
                disabled={isPending}
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>
            <label className="flex items-start gap-2 text-sm">
              <Checkbox
                checked={blankConfirmed}
                disabled={isPending}
                onCheckedChange={(value) => setBlankConfirmed(value === true)}
              />
              {t("vg_generate_from_pdf_blank_confirm")}
            </label>
            {isPending && (
              <p role="status" className="text-sm text-gray-500">
                {t("generate_from_pdf_wait")}
              </p>
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => onOpenChange(false)}
              >
                {t("cancel")}
              </Button>
              <Button
                onClick={onGenerate}
                disabled={!file || !blankConfirmed || isPending}
              >
                {isPending ? t("generating") : t("generate")}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
