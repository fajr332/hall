import { z } from "zod";

export const reportReasons = [
  "محتوى مخالف",
  "مشكلة مكررة",
  "فيها معلومات خاصة",
  "أخرى",
] as const;

export type ReportReason = (typeof reportReasons)[number];

export const agreeSchema = z.object({
  action: z.enum(["add", "remove"]),
});

export const benefitSchema = z.object({
  note: z
    .string()
    .trim()
    .max(300, "الملاحظة طويلة، الحد ٣٠٠ حرف")
    .refine(
      (value) => value === "" || value.length >= 3,
      "اكتب ٣ أحرف على الأقل أو اترك الخانة فاضية",
    ),
});

export const reportSchema = z.object({
  reason: z.enum(reportReasons, { error: "اختر سبب البلاغ" }),
});