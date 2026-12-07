"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { countryCodes } from "@/lib/validation/problem";
import { solutionSchema, type SolutionInput } from "@/lib/validation/solution";

const contactOptions = [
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

export function SolutionForm({
  initialProblemNumber,
}: {
  initialProblemNumber: string;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const startedAt = useRef(0);
  const trapRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<SolutionInput>({
    resolver: zodResolver(solutionSchema),
    defaultValues: {
      problemNumber: initialProblemNumber,
      description: "",
      contactMethod: "phone",
      countryCode: "+966",
      contactValue: "",
      agreed: false,
    },
  });
  const method = useWatch({ control, name: "contactMethod" });

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const onSubmit = async (values: SolutionInput) => {
    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch("/api/solutions", {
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

  const sendAnother = () => {
    setStatus("idle");
    startedAt.current = Date.now();
  };

  if (status === "success") {
    return (
      <div className="form-body" role="status">
        <p className="form-status">وصل حلك 💡 إذا وافق صاحب المشكلة، بنتواصل معك.</p>
        <Link href="/problems" className="retro-button retro-paper">تصفّح المشاكل</Link>
        <button type="button" className="retro-button retro-sun" onClick={sendAnother}>
          أرسل حل ثاني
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
        <label htmlFor="problemNumber">رقم المشكلة</label>
        <input
          id="problemNumber"
          className="input"
          dir="ltr"
          inputMode="numeric"
          placeholder="مثال: 12"
          aria-invalid={!!errors.problemNumber}
          {...register("problemNumber")}
        />
        {errors.problemNumber && <p className="field-error" role="alert">{errors.problemNumber.message}</p>}
      </div>

      <div className="field">
        <label htmlFor="description">وصف حلك</label>
        <textarea
          id="description"
          className="input"
          rows={6}
          placeholder="وش فكرتك؟ وكيف تحل المشكلة؟"
          aria-invalid={!!errors.description}
          {...register("description")}
        />
        {errors.description && <p className="field-error" role="alert">{errors.description.message}</p>}
      </div>

      <fieldset className="contact-box">
        <legend>طريقة التواصل معك</legend>
        <p className="hint">(إلزامية، وما تظهر للناس)</p>

        <div className="choices">
          {contactOptions.map((option) => (
            <label className="choice" key={option.value}>
              <input type="radio" value={option.value} {...register("contactMethod", { onChange: () => setValue("contactValue", "") })} />
              {option.label}
            </label>
          ))}
        </div>

        <div className="field">
          <div className="contact-row">
            {method === "phone" && (
              <select className="input code-select" aria-label="مفتاح الدولة" {...register("countryCode")}>
                {countryCodes.map((country) => (
                  <option key={country.code} value={country.code}>{country.name} {country.code}</option>
                ))}
              </select>
            )}
            <input
              className="input"
              dir="ltr"
              aria-label="وسيلة التواصل"
              placeholder={placeholders[method]}
              aria-invalid={!!errors.contactValue}
              {...register("contactValue")}
            />
          </div>
          {errors.contactValue && <p className="field-error" role="alert">{errors.contactValue.message}</p>}
        </div>
      </fieldset>

      <div className="field">
        <label className="choice">
          <input type="checkbox" {...register("agreed")} />
          أفهم أن حلّ توصل فقط، ولا تضمن الحل ولا أي اتفاق بيني وبين صاحب المشكلة.
        </label>
        {errors.agreed && <p className="field-error" role="alert">{errors.agreed.message}</p>}
      </div>

      <button type="submit" className="retro-button retro-primary" disabled={status === "sending"}>
        {status === "sending" ? "جارٍ الإرسال..." : "أرسل حلك"}
      </button>

      {status === "error" && <p className="field-error" role="alert">{message}</p>}
    </form>
  );
}