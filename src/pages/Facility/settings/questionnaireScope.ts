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

/** A department's (or unit's) questionnaires, on its page in facility settings. */
export function departmentQuestionnaireScope(
  facilityId: string,
  facilityOrganizationId: string,
): QuestionnaireScope {
  return {
    authContext: "facility_organization",
    facilityOrganizationId,
    basePath: `/facility/${facilityId}/settings/departments/${facilityOrganizationId}/questionnaires`,
  };
}
