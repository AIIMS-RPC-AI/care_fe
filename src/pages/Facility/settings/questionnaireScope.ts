import type { QuestionnaireScope } from "@/types/questionnaire/questionnaire";

/** Facility-level scope for the questionnaire manage pages. */
export function questionnaireScope(facilityId: string): QuestionnaireScope {
  return {
    authContext: "facility",
    facilityId,
    basePath: `/facility/${facilityId}/settings/questionnaires`,
  };
}

/** The signed-in user's own (personal) questionnaires in a facility. */
export function personalQuestionnaireScope(
  facilityId: string,
): QuestionnaireScope {
  return {
    authContext: "user",
    facilityId,
    basePath: `/facility/${facilityId}/settings/my_questionnaires`,
  };
}
