import { z } from "zod";

export const categories = [
  "الصحة", "التعليم والدراسة", "العمل والوظيفة", "التقنية", "البيت والأسرة",
  "كبار السن وذوي الإعاقة", "التنقل والمواصلات", "المال والتسوق",
  "البيئة والاستدامة", "المجتمع والتطوع", "السفر والترفيه", "أخرى",
] as const;

export const countryCodes = [
  { code: "+966", name: "السعودية" },
  { code: "+971", name: "الإمارات" },
  { code: "+965", name: "الكويت" },
  { code: "+974", name: "قطر" },
  { code: "+973", name: "البحرين" },
  { code: "+968", name: "عمان" },
  { code: "+962", name: "الأردن" },
  { code: "+20", name: "مصر" },
  { code: "+964", name: "العراق" },
  { code: "+212", name: "المغرب" },
] as const;

// يحول الأرقام العربية إلى إنجليزية قبل الفحص
export function toEnglishDigits(value: string) {
  return value.replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

// النصوص العامة: بدون روابط ولا إيميلات ولا أرقام جوال
function isSafePublicText(value: string) {
  const text = toEnglishDigits(value);
  const hasEmail = /\S+@\S+\.\S+/.test(text);
  const hasLink = /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|sa|io|me|co)\b)/i.test(text);
  const hasPhone = /(\d[\s-]?){9,}/.test(text);
  return !hasEmail && !hasLink && !hasPhone;
}

const unsafeMessage = "احذف الروابط والإيميلات وأرقام الجوال من النص";

export const problemSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(5, "اكتب عنوان من ٥ أحرف على الأقل")
      .max(100, "العنوان طويل، الحد ١٠٠ حرف")
      .refine(isSafePublicText, unsafeMessage),
    category: z.enum(categories, { error: "اختر المجال" }),
    description: z
      .string()
      .trim()
      .min(20, "اشرح أكثر شوي، ٢٠ حرف على الأقل")
      .max(2000, "الشرح طويل، الحد ٢٠٠٠ حرف")
      .refine(isSafePublicText, unsafeMessage),
    contactMethod: z.enum(["none", "phone", "email", "x"]),
    countryCode: z.string(),
    contactValue: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    if (data.contactMethod === "none") return;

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

export type ProblemInput = z.infer<typeof problemSchema>;