import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute(
  "/_app/facility/$facilityId/settings/my_questionnaires",
)({
  staticData: { crumb: "vg_my_questionnaires" },
});
