import { createFileRoute, useParams } from "@tanstack/react-router";

import { QuestionnaireDetailPage } from "@/components/QuestionnaireV2/manage/QuestionnaireDetailPage";
import { questionnaireShowSearch } from "@/lib/router/search/admin";
import { departmentQuestionnaireScope } from "@/pages/Facility/settings/questionnaireScope";

export const Route = createFileRoute(
  "/_app/facility/$facilityId/settings/departments/$id/questionnaires/$questionnaireId/",
)({
  validateSearch: questionnaireShowSearch,
  component: RouteComponent,
});

function RouteComponent() {
  const { facilityId, id, questionnaireId } = useParams({
    from: "/_app/facility/$facilityId/settings/departments/$id/questionnaires/$questionnaireId/",
  });
  return (
    <QuestionnaireDetailPage
      scope={departmentQuestionnaireScope(facilityId, id)}
      id={questionnaireId}
    />
  );
}
