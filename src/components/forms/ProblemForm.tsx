"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { categories, countryCodes, problemSchema, type ProblemInput } from "@/lib/validation/problem";

const contactOptions = [
  { value: "none", label: "بدون" },
  { value: "phone", label: "جوال" },
  { value: "email", label: "إيميل" },
  { value: "x", label: "حساب إكس" },
] as const;

const placeholders = {
  phone: "5XXXXXXXX",
  email: "name@example.com",
  x: "@username",
};

export function ProblemForm() {
  const [checked, setChecked] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<ProblemInput>({
    resolver: zodResolver(problemSchema),
    defaultValues: { title: "", description: "", contactMethod: "none", countryCode: "+966", contactValue: "" },
  });
  const method = useWatch({ control, name: "contactMethod" });

  // الحفظ يضاف عند ربط قاعدة البيانات
  const onSubmit = () => setChecked(true);

  return (
    <form className="form-body" onSubmit={handleSubmit(onSubmit)} onChange={() => setChecked(false)} noValidate>
      <div className="field">
        <label htmlFor="title">عنوان المشكلة</label>
        <input id="title" className="input" placeholder="مثال: أنسى مواعيد أدوية أمي" aria-invalid={!!errors.title} {...register("title")} />
        {errors.title && <p className="field-error" role="alert">{errors.title.message}</p>}
      </div>

      <div className="field">
        <label htmlFor="category">المجال</label>
        <select id="category" className="input" defaultValue="" aria-invalid={!!errors.category} {...register("category")}>
          <option value="" disabled>اختر المجال</option>
          {categories.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
        {errors.category && <p className="field-error" role="alert">{errors.category.message}</p>}
      </div>

      <div className="field">
        <label htmlFor="description">اشرح المشكلة</label>
        <textarea id="description" className="input" rows={5} placeholder="وش اللي يصير؟ ومتى يضايقك؟" aria-invalid={!!errors.description} {...register("description")} />
        {errors.description && <p className="field-error" role="alert">{errors.description.message}</p>}
      </div>

      <fieldset className="contact-box">
        <legend>يمكن حل مشكلتك في الطريق</legend>
        <p>ممكن يجي مبدع ويبتكر لها حل! اترك لنا وسيلة تواصل عشان نوصلك له، ومرّ علينا بين فترة وفترة، يمكن تلقى مشاكل تلهمك أنت بعد.</p>
        <p className="hint">(اختياري، ما تظهر للناس، وما نشاركها إلا بموافقتك)</p>

        <div className="choices">
          {contactOptions.map((option) => (
            <label className="choice" key={option.value}>
              <input type="radio" value={option.value} {...register("contactMethod", { onChange: () => setValue("contactValue", "") })} />
              {option.label}
            </label>
          ))}
        </div>

        {method !== "none" && (
          <div className="field">
            <div className="contact-row">
              {method === "phone" && (
                <select className="input code-select" aria-label="مفتاح الدولة" {...register("countryCode")}>
                  {countryCodes.map((country) => (
                    <option key={country.code} value={country.code}>{country.name} {country.code}</option>
                  ))}
                </select>
              )}
              <input className="input" dir="ltr" aria-label="وسيلة التواصل" placeholder={placeholders[method]} aria-invalid={!!errors.contactValue} {...register("contactValue")} />
            </div>
            {errors.contactValue && <p className="field-error" role="alert">{errors.contactValue.message}</p>}
          </div>
        )}
      </fieldset>

      <p className="notice">لا تكتب أسماء أو معلومات خاصة، مشكلتك تنشر فورًا.</p>

      <button type="submit" className="retro-button retro-primary">انشر المشكلة</button>

      {checked && <p className="form-status" role="status">النموذج سليم، بس النشر لسا ما اشتغل.</p>}
    </form>
  );
}