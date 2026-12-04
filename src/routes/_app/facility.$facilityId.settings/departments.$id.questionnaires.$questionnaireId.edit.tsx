import { createFileRoute, useParams } from "@tanstack/react-router";

import { QuestionnaireStudioPage } from "@/components/QuestionnaireV2/studio/QuestionnaireStudioPage";
import { questionnaireStudioSearch } from "@/lib/router/search/admin";
import { departmentQuestionnaireScope } from "@/pages/Facility/settings/questionnaireScope";

export const Route = createFileRoute(
  "/_app/facility/$facilityId/settings/departments/$id/questionnaires/$questionnaireId/edit",
)({
  validateSearch: questionnaireStudioSearch,
  component: RouteComponent,
  staticData: { sidebar: false },
});

function RouteComponent() {
  const { facilityId, id, questionnaireId } = useParams({
    from: "/_app/facility/$facilityId/settings/departments/$id/questionnaires/$questionnaireId/edit",
  });
  return (
    <QuestionnaireStudioPage
      scope={departmentQuestionnaireScope(facilityId, id)}
      id={questionnaireId}
    />
  );
}
