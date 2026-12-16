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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import { formatPartialDate } from "@/components/Questionnaire/ResourceResponses/response";

import { formatDateTime } from "@/Utils/utils";
import type { ResponseValue } from "@/types/questionnaire/form";

import type { CopyReviewRow } from "./copyLastReview";

function valueText(entry: ResponseValue, t: (key: string) => string): string {
  const { value, coding, unit } = entry;
  const text =
    typeof value === "boolean"
      ? t(value ? "yes" : "no")
      : value instanceof Date
        ? formatDateTime(value.toISOString())
        : entry.type === "date" && typeof value === "string"
          ? (formatPartialDate(value) ?? value)
          : value !== undefined
            ? String(value)
            : (coding?.display ?? coding?.code ?? "");
  return unit ? `${text} ${unit.display ?? unit.code}` : text;
}

/**
 * Clinical safety: copied-forward values are confirmed, not trusted. Rows start
 * ticked unless measured or calculated; Apply writes only the ticked ones.
 */
export function CopyLastReviewDialog({
  rows,
  onApply,
  onCancel,
  title,
  description,
  appendableIds,
}: {
  /** Ticked repeating groups here already hold rows in the live form; the
   *  clinician chooses to replace those rows or append after them. */
  appendableIds?: ReadonlySet<string>;
  /** Replace the Copy Last wording, e.g. when applying a template. */
  title?: string;
  description?: string;
  rows: CopyReviewRow[];
  onApply: (selectedIds: ReadonlySet<string>, append: boolean) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState(
    () =>
      new Set(
        rows.filter((row) => row.defaultSelected).map((row) => row.questionId),
      ),
  );

  const [append, setAppend] = useState(false);
  const askAppend = [...selected].some((id) => appendableIds?.has(id));

  const toggle = (id: string, on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  return (
    <Dialog open onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title ?? t("copy_last_review_title")}</DialogTitle>
          <DialogDescription>
            {description ?? t("copy_last_review_help")}
          </DialogDescription>
        </DialogHeader>
        <ul className="max-h-96 space-y-2 overflow-y-auto">
          {rows.map((row) => {
            const id = `copy-last-${row.questionId}`;
            const text = [
              row.groupRows
                ? t("copy_last_review_rows", { count: row.groupRows })
                : row.values.map((entry) => valueText(entry, t)).join(", "),
              row.note,
            ]
              .filter(Boolean)
              .join(" · ");
            return (
              <li key={row.questionId} className="flex items-start gap-3">
                <Checkbox
                  id={id}
                  checked={selected.has(row.questionId)}
                  onCheckedChange={(on) => toggle(row.questionId, !!on)}
                  className="mt-1"
                />
                <label htmlFor={id} className="min-w-0 flex-1 text-sm">
                  <span className="block font-medium">{row.label}</span>
                  <span className="block break-words">{text}</span>
                  {row.recordedAt && (
                    <span className="block text-xs text-gray-500">
                      {t("copy_last_review_recorded", {
                        date: formatDateTime(row.recordedAt),
                      })}
                    </span>
                  )}
                </label>
              </li>
            );
          })}
        </ul>
        {askAppend && (
          <RadioGroup
            value={append ? "append" : "replace"}
            onValueChange={(value) => setAppend(value === "append")}
            className="gap-2 text-sm"
          >
            <label className="flex items-center gap-2">
              <RadioGroupItem value="replace" />
              {t("template_rows_replace")}
            </label>
            <label className="flex items-center gap-2">
              <RadioGroupItem value="append" />
              {t("template_rows_append")}
            </label>
          </RadioGroup>
        )}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel}>
            {t("cancel")}
          </Button>
          <Button
            type="button"
            disabled={selected.size === 0}
            onClick={() => onApply(selected, askAppend && append)}
          >
            {t("copy_last_review_apply")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
