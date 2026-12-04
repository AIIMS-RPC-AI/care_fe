import { createFileRoute, useParams } from "@tanstack/react-router";

import { QuestionnaireDetailPage } from "@/components/QuestionnaireV2/manage/QuestionnaireDetailPage";
import { questionnaireShowSearch } from "@/lib/router/search/admin";
import { personalQuestionnaireScope } from "@/pages/Facility/settings/questionnaireScope";

export const Route = createFileRoute(
  "/_app/facility/$facilityId/settings/my_questionnaires/$id/",
)({
  validateSearch: questionnaireShowSearch,
  component: RouteComponent,
});

function RouteComponent() {
  const { facilityId, id } = useParams({
    from: "/_app/facility/$facilityId/settings/my_questionnaires/$id/",
  });
  return (
    <QuestionnaireDetailPage
      scope={personalQuestionnaireScope(facilityId)}
      id={id}
    />
  );
}
