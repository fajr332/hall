import { createIdSet } from "@/lib/id-set";

// نتذكر في متصفح الزائر وش تفاعل معه، عشان ما يكرر
export const useAgreed = createIdSet("hall:agreed");
export const useBenefited = createIdSet("hall:benefited");
export const useReported = createIdSet("hall:reported");