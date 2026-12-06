import { z } from "zod";

export const improvementAreas = [
  "التصميم والشكل",
  "سهولة الاستخدام",
  "المجالات والتصنيفات",
  "ميزة جديدة",
  "مشكلة تقنية",
  "أخرى",
] as const;

export const suggestionSchema = z.object({
  message: z
    .string()
    .trim()
    .min(10, "اكتب اقتراحك بـ ١٠ أحرف على الأقل")
    .max(1000, "الاقتراح طويل، الحد ١٠٠٠ حرف"),
  area: z.enum(improvementAreas, { error: "اختر وش تبي نحسن" }),
  email: z.union([z.literal(""), z.email("الإيميل غير صحيح")]),
});

export type SuggestionInput = z.infer<typeof suggestionSchema>;