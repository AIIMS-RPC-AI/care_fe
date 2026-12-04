import { createFileRoute, useParams } from "@tanstack/react-router";

import { QuestionnaireRevisionPage } from "@/components/QuestionnaireV2/manage/QuestionnaireRevisionPage";
import { departmentQuestionnaireScope } from "@/pages/Facility/settings/questionnaireScope";

export const Route = createFileRoute(
  "/_app/facility/$facilityId/settings/departments/$id/questionnaires/$questionnaireId/versions/$revisionId",
)({
  component: RouteComponent,
});

function RouteComponent() {
  const { facilityId, id, questionnaireId, revisionId } = useParams({
    from: "/_app/facility/$facilityId/settings/departments/$id/questionnaires/$questionnaireId/versions/$revisionId",
  });
  return (
    <QuestionnaireRevisionPage
      scope={departmentQuestionnaireScope(facilityId, id)}
      id={questionnaireId}
      revisionId={revisionId}
    />
  );
}
