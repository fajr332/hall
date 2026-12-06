"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { improvementAreas, suggestionSchema, type SuggestionInput } from "@/lib/validation/suggestion";

type Status = "idle" | "sending" | "success" | "error";

export function SuggestionForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const startedAt = useRef(0);
  const trapRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SuggestionInput>({
    resolver: zodResolver(suggestionSchema),
    defaultValues: { message: "", email: "" },
  });

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const onSubmit = async (values: SuggestionInput) => {
    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch("/api/suggestions", {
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
        <p className="form-status">وصل اقتراحك، شكرًا إنك شاركتنا 🤍</p>
        <button type="button" className="retro-button retro-sun" onClick={sendAnother}>
          أرسل اقتراح ثاني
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

      <button type="submit" className="retro-button retro-primary" disabled={status === "sending"}>
        {status === "sending" ? "جارٍ الإرسال..." : "أرسل الاقتراح"}
      </button>

      {status === "error" && <p className="field-error" role="alert">{message}</p>}
    </form>
  );
}