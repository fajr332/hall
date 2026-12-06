"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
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

type Status = "idle" | "sending" | "success" | "error";

export function ProblemForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [problemId, setProblemId] = useState<number | null>(null);
  const startedAt = useRef(0);
  const trapRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ProblemInput>({
    resolver: zodResolver(problemSchema),
    defaultValues: { title: "", description: "", contactMethod: "none", countryCode: "+966", contactValue: "" },
  });
  const method = useWatch({ control, name: "contactMethod" });

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const onSubmit = async (values: ProblemInput) => {
    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch("/api/problems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          trap: trapRef.current?.value ?? "",
          elapsedMs: Date.now() - startedAt.current,
        }),
      });
      const data = await response.json().catch(() => null);

      if (response.ok && data?.ok) {
        setProblemId(typeof data.id === "number" ? data.id : null);
        setStatus("success");
        reset();
        return;
      }

      setStatus("error");
      setMessage(data?.message ?? "صار خطأ، حاول مرة ثانية.");
    } catch {
      setStatus("error");
      setMessage("تعذر الاتصال، تأكد من الإنترنت وحاول مرة ثانية.");
    }
  };

  const startAnother = () => {
    setStatus("idle");
    setProblemId(null);
    startedAt.current = Date.now();
  };

  if (status === "success") {
    return (
      <div className="form-body" role="status">
        <p className="form-status">وصلت مشكلتك وصارت ظاهرة للمبتكرين 🤍</p>
        {problemId !== null && (
          <p>
            رقم مشكلتك: <strong>{problemId}</strong>. احتفظ فيه عشان تتابعها.
          </p>
        )}
        <Link href="/#latest" className="retro-button retro-paper">تصفّح المشاكل</Link>
        <button type="button" className="retro-button retro-sun" onClick={startAnother}>
          انشر مشكلة ثانية
        </button>
      </div>
    );
  }

  return (
    <form
      className="form-body"
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event);
      }}
      onChange={() => {
        if (status === "error") setStatus("idle");
      }}
      noValidate
    >
      <div
        aria-hidden="true"
        style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", opacity: 0, pointerEvents: "none" }}
      >
        <label>
          لا تعبّي هذا الحقل
          <input ref={trapRef} type="text" name="trap" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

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

      <button type="submit" className="retro-button retro-primary" disabled={status === "sending"}>
        {status === "sending" ? "جارٍ النشر..." : "انشر المشكلة"}
      </button>

      {status === "error" && <p className="field-error" role="alert">{message}</p>}
    </form>
  );
}