import { HttpMethod, Type } from "@/Utils/request/types";

export interface QuestionnaireAiDraftResponse {
  // Same shape the JSON import accepts; validated with parseQuestionnaireImport.
  questionnaire: unknown;
  provider: string;
  model: string;
  warnings: string[];
}

export default {
  generateDraft: {
    path: "/api/vg_care_ai/questionnaire/draft/",
    method: HttpMethod.POST,
    TRes: Type<QuestionnaireAiDraftResponse>(),
    TBody: Type<FormData>(),
  },
} as const;
