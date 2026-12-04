import { createFileRoute, useParams } from "@tanstack/react-router";

import { QuestionnaireStudioPage } from "@/components/QuestionnaireV2/studio/QuestionnaireStudioPage";
import { questionnaireStudioSearch } from "@/lib/router/search/admin";
import { personalQuestionnaireScope } from "@/pages/Facility/settings/questionnaireScope";

export const Route = createFileRoute(
  "/_app/facility/$facilityId/settings/my_questionnaires/$id/edit",
)({
  validateSearch: questionnaireStudioSearch,
  component: RouteComponent,
  staticData: { sidebar: false },
});

function RouteComponent() {
  const { facilityId, id } = useParams({
    from: "/_app/facility/$facilityId/settings/my_questionnaires/$id/edit",
  });
  return (
    <QuestionnaireStudioPage
      scope={personalQuestionnaireScope(facilityId)}
      id={id}
    />
  );
}
