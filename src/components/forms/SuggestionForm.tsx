"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { improvementAreas, suggestionSchema, type SuggestionInput } from "@/lib/validation/suggestion";

export function SuggestionForm() {
  const [checked, setChecked] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SuggestionInput>({
    resolver: zodResolver(suggestionSchema),
    defaultValues: { message: "", email: "" },
  });

  // الإرسال يضاف عند ربط قاعدة البيانات
  const onSubmit = () => setChecked(true);

  return (
    <form className="form-body" onSubmit={handleSubmit(onSubmit)} onChange={() => setChecked(false)} noValidate>
      <div className="field">
        <label htmlFor="area">وش تبي نحسن؟</label>
        <select id="area" className="input" defaultValue="" aria-invalid={!!errors.area} {...register("area")}>
          <option value="" disabled>اختر</option>
          {improvementAreas.map((area) => (
            <option key={area} value={area}>{area}</option>
          ))}
        </select>
        {errors.area && <p className="field-error" role="alert">{errors.area.message}</p>}
      </div>

      <div className="field">
        <label htmlFor="message">اقتراحك أو ملاحظتك</label>
        <textarea id="message" className="input" rows={5} placeholder="اكتب لنا بحرية" aria-invalid={!!errors.message} {...register("message")} />
        {errors.message && <p className="field-error" role="alert">{errors.message.message}</p>}
      </div>

      <div className="field">
        <label htmlFor="email">إيميلك (اختياري)</label>
        <input id="email" type="email" dir="ltr" className="input" placeholder="name@example.com" aria-invalid={!!errors.email} {...register("email")} />
        {errors.email && <p className="field-error" role="alert">{errors.email.message}</p>}
      </div>

      <button type="submit" className="retro-button retro-primary">أرسل الاقتراح</button>

      {checked && <p className="form-status" role="status">الاقتراح سليم، بس الإرسال لسا ما اشتغل.</p>}
    </form>
  );
}