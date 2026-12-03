import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import useAuthUser from "@/hooks/useAuthUser";
import FacilityOrganizationTreeSelect from "@/pages/Facility/settings/organizations/components/FacilityOrganizationTreeSelect";

import { handleHttpError } from "@/Utils/request/errorHandler";
import { callApi } from "@/Utils/request/query";
import type { QuestionnaireResponseTemplateCreateSpec } from "@/types/questionnaire/questionnaireResponseTemplate";
import { questionnaireResponseTemplateApi } from "@/types/questionnaire/questionnaireResponseTemplateApi";

type TemplateAnswers = NonNullable<
  QuestionnaireResponseTemplateCreateSpec["template_data"]["questionnaire"]
>;

/**
 * Saves the form's answered plain questions as a template for this
 * questionnaire: visible to the author only, or also to a department of
 * the facility (the backend extends that to its sub-departments).
 */
export function SaveResponseTemplateDialog({
  questionnaireSlug,
  facilityId,
  answers,
  onClose,
}: {
  questionnaireSlug: string;
  facilityId: string;
  answers: TemplateAnswers;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const authUser = useAuthUser();
  const queryClient = useQueryClient();

  const schema = z
    .object({
      name: z.string().trim().min(1, t("response_template_name_required")),
      description: z.string().trim(),
      scope: z.enum(["me", "department"]),
      organizations: z.array(z.string()),
    })
    .refine((data) => data.scope === "me" || data.organizations.length > 0, {
      path: ["organizations"],
      message: t("response_template_department_required"),
    });
  type FormValues = z.infer<typeof schema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      scope: "me",
      organizations: [],
    },
  });
  const scope = useWatch({ control: form.control, name: "scope" });

  const { mutate: save, isPending } = useMutation({
    mutationFn: (body: QuestionnaireResponseTemplateCreateSpec) =>
      callApi(questionnaireResponseTemplateApi.create, { body }),
    onSuccess: (_, variables) => {
      toast.success(t("response_template_saved", { name: variables.name }));
      queryClient.invalidateQueries({
        queryKey: ["questionnaire_response_templates"],
      });
      onClose();
    },
    onError: handleHttpError,
  });

  const onSubmit = (values: FormValues) =>
    save({
      name: values.name,
      description: values.description,
      questionnaire: questionnaireSlug,
      facility: facilityId,
      template_data: { questionnaire: answers },
      users: [authUser.username],
      facility_organizations:
        values.scope === "department" ? values.organizations : [],
    });

  return (
    <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("save_as_template")}</DialogTitle>
          <DialogDescription>
            {t("save_response_template_help", { count: answers.length })}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("template_name")}</FormLabel>
                  <FormControl>
                    <Input {...field} autoComplete="off" autoFocus />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("description")}</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={2} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="scope"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("response_template_scope")}</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="me">
                        {t("response_template_scope_me")}
                      </SelectItem>
                      <SelectItem value="department">
                        {t("response_template_scope_department")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {scope === "department" && (
              <FormField
                control={form.control}
                name="organizations"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("select_department")}</FormLabel>
                    <FormControl>
                      <FacilityOrganizationTreeSelect
                        facilityId={facilityId}
                        value={field.value}
                        onChange={(ids) => field.onChange(ids ?? [])}
                        optional
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={onClose}
              >
                {t("cancel")}
              </Button>
              <Button type="submit" disabled={isPending}>
                {t("save")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
