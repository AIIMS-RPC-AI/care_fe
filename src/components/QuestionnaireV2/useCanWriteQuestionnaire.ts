import { useQuery } from "@tanstack/react-query";

import { getPermissions } from "@/common/Permissions";

import { usePermissions } from "@/context/PermissionContext";

import { useCurrentFacilitySilently } from "@/pages/Facility/utils/useCurrentFacility";

import facilityOrganizationApi from "@/types/facilityOrganization/facilityOrganizationApi";
import { QuestionnaireScope } from "@/types/questionnaire/questionnaire";
import query from "@/Utils/request/query";

/**
 * Whether the current user may mutate questionnaires in `scope`, mirroring the
 * backend rules: instance → superuser; facility → write role on the facility's
 * root organization; user and facility_organization → write role in the
 * facility (the org's parent chain reaches the root, so root permissions are
 * a conservative stand-in until the org itself is loaded). Editor and
 * publisher roles also count (see below).
 *
 * `isLoading` tracks the facility fetch, not data presence, so a user who
 * cannot read the facility does not stay on the loading skeleton forever.
 */
export function useCanWriteQuestionnaire(scope: QuestionnaireScope): {
  canWrite: boolean;
  isLoading: boolean;
} {
  const { hasPermission, isSuperAdmin } = usePermissions();
  const { facility, isFacilityLoading } = useCurrentFacilitySilently();

  // A department form: the user's permissions in that department and its ancestors, as the
  // backend checks them (`permissions` on the organization's retrieve).
  const orgId =
    scope.authContext === "facility_organization"
      ? scope.facilityOrganizationId
      : undefined;
  const { data: org, isLoading: isOrgLoading } = useQuery({
    queryKey: ["facilityOrganization", orgId],
    queryFn: query(facilityOrganizationApi.get, {
      pathParams: {
        facilityId: facility?.id ?? "",
        organizationId: orgId ?? "",
      },
    }),
    enabled: !!orgId && !!facility?.id,
  });

  if (scope.authContext === "instance") {
    return { canWrite: isSuperAdmin, isLoading: false };
  }

  if (scope.authContext === "facility_organization") {
    const p = getPermissions(hasPermission, org?.permissions ?? []);
    return {
      canWrite:
        isSuperAdmin ||
        p.canWriteQuestionnaire ||
        p.canEditQuestionnaireDraft ||
        p.canPublishQuestionnaire,
      isLoading: isFacilityLoading || isOrgLoading,
    };
  }

  const { canWriteQuestionnaire, canWritePersonalQuestionnaire } =
    getPermissions(
      hasPermission,
      scope.authContext === "user"
        ? (facility?.permissions ?? [])
        : (facility?.root_org_permissions ?? []),
    );

  // Form Editor / Form Publisher (vg_care_qgov) are granted per department, so
  // for a department form look at every org's permissions; the backend still
  // scopes the write to that department.
  const { canEditQuestionnaireDraft, canPublishQuestionnaire } = getPermissions(
    hasPermission,
    scope.authContext === "facility"
      ? (facility?.root_org_permissions ?? [])
      : (facility?.permissions ?? []),
  );

  return {
    canWrite:
      canWriteQuestionnaire ||
      // Personal forms (vg_care_qgov): any membership in the facility with this permission.
      (scope.authContext === "user"
        ? canWritePersonalQuestionnaire
        : canEditQuestionnaireDraft || canPublishQuestionnaire),
    isLoading: isFacilityLoading,
  };
}
