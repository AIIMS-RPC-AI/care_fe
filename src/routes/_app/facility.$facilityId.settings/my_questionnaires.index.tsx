import { createFileRoute, useParams } from "@tanstack/react-router";

import { QuestionnaireListPage } from "@/components/QuestionnaireV2/manage/QuestionnaireListPage";
import { questionnaireListSearch } from "@/lib/router/search/admin";
import { personalQuestionnaireScope } from "@/pages/Facility/settings/questionnaireScope";

export const Route = createFileRoute(
  "/_app/facility/$facilityId/settings/my_questionnaires/",
)({
  validateSearch: questionnaireListSearch,
  component: RouteComponent,
});

function RouteComponent() {
  const { facilityId } = useParams({
    from: "/_app/facility/$facilityId/settings/my_questionnaires/",
  });
  return (
    <QuestionnaireListPage scope={personalQuestionnaireScope(facilityId)} />
  );
}
