import { z } from "zod";
import { toEnglishDigits } from "@/lib/validation/problem";

// وصف الحل يصل للإدارة فقط، فنسمح بالروابط (عرض تجريبي أو GitHub)
export const solutionSchema = z
  .object({
    problemNumber: z
      .string()
      .trim()
      .refine(
        (value) => /^\d{1,10}$/.test(toEnglishDigits(value)),
        "اكتب رقم المشكلة بالأرقام فقط",
      ),
    description: z
      .string()
      .trim()
      .min(20, "اشرح حلك أكثر شوي، ٢٠ حرف على الأقل")
      .max(2000, "الشرح طويل، الحد ٢٠٠٠ حرف"),
    contactMethod: z.enum(["phone", "email", "x"], {
      error: "اختر وسيلة التواصل",
    }),
    countryCode: z.string(),
    contactValue: z.string().trim(),
    agreed: z
      .boolean()
      .refine((value) => value === true, "لازم توافق قبل الإرسال"),
  })
  .superRefine((data, ctx) => {
    const value = toEnglishDigits(data.contactValue);
    let error = "";

    if (data.contactMethod === "phone") {
      const valid = data.countryCode === "+966" ? /^0?5\d{8}$/ : /^\d{7,12}$/;
      if (!valid.test(value)) error = "رقم الجوال غير صحيح";
    }
    if (data.contactMethod === "email" && !z.email().safeParse(value).success) {
      error = "الإيميل غير صحيح";
    }
    if (data.contactMethod === "x" && !/^@?[A-Za-z0-9_]{1,15}$/.test(value)) {
      error = "اسم الحساب غير صحيح";
    }

    if (error) {
      ctx.addIssue({ code: "custom", path: ["contactValue"], message: error });
    }
  });

export type SolutionInput = z.infer<typeof solutionSchema>;