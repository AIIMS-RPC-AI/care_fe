import { createFileRoute, useParams } from "@tanstack/react-router";

import { QuestionnaireCreatePage } from "@/components/QuestionnaireV2/manage/QuestionnaireCreatePage";
import { departmentQuestionnaireScope } from "@/pages/Facility/settings/questionnaireScope";

export const Route = createFileRoute(
  "/_app/facility/$facilityId/settings/departments/$id/questionnaires/new",
)({
  component: RouteComponent,
});

function RouteComponent() {
  const { facilityId, id } = useParams({
    from: "/_app/facility/$facilityId/settings/departments/$id/questionnaires/new",
  });
  return (
    <QuestionnaireCreatePage
      scope={departmentQuestionnaireScope(facilityId, id)}
    />
  );
}
