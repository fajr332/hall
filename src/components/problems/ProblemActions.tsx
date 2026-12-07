"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/layout/Icon";
import { formatCount } from "@/lib/format";
import { useAgreed, useBenefited, useReported } from "@/lib/device-state";
import { reportReasons } from "@/lib/validation/interaction";

type Panel = "none" | "benefit" | "report";
type Notice = { kind: "ok" | "error"; text: string };
type PostResult = { ok: boolean; message?: string; count?: number };

const genericError = "صار خطأ، حاول مرة ثانية.";

async function post(path: string, body: unknown): Promise<PostResult> {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => null);

    if (response.ok && data?.ok === true) {
      return {
        ok: true,
        count: typeof data.count === "number" ? data.count : undefined,
      };
    }
    return {
      ok: false,
      message: typeof data?.message === "string" ? data.message : genericError,
    };
  } catch {
    return {
      ok: false,
      message: "تعذر الاتصال، تأكد من الإنترنت وحاول مرة ثانية.",
    };
  }
}

export function ProblemActions({
  problemId,
  initialAgree,
  initialBenefit,
  hasContact,
}: {
  problemId: number;
  initialAgree: number;
  initialBenefit: number;
  hasContact: boolean;
}) {
  const agreed = useAgreed();
  const benefited = useBenefited();
  const reported = useReported();

  const [agreeCount, setAgreeCount] = useState(initialAgree);
  const [benefitCount, setBenefitCount] = useState(initialBenefit);
  const [panel, setPanel] = useState<Panel>("none");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);

  const hasAgreed = agreed.ids.includes(problemId);
  const hasBenefited = benefited.ids.includes(problemId);
  const hasReported = reported.ids.includes(problemId);

  const togglePanel = (target: Panel) => {
    setNotice(null);
    setPanel((current) => (current === target ? "none" : target));
  };

  const toggleAgree = async () => {
    if (busy) return;
    setBusy(true);
    setNotice(null);

    const result = await post(`/api/problems/${problemId}/agree`, {
      action: hasAgreed ? "remove" : "add",
    });

    if (result.ok) {
      if (result.count !== undefined) setAgreeCount(result.count);
      if (hasAgreed) agreed.remove(problemId);
      else agreed.add(problemId);
    } else {
      setNotice({ kind: "error", text: result.message ?? genericError });
    }
    setBusy(false);
  };

  const submitBenefit = async () => {
    if (busy) return;
    const trimmed = note.trim();
    if (trimmed !== "" && trimmed.length < 3) {
      setNotice({
        kind: "error",
        text: "اكتب ٣ أحرف على الأقل أو اترك الخانة فاضية",
      });
      return;
    }

    setBusy(true);
    setNotice(null);
    const result = await post(`/api/problems/${problemId}/benefit`, {
      note: trimmed,
    });

    if (result.ok) {
      if (result.count !== undefined) setBenefitCount(result.count);
      benefited.add(problemId);
      setPanel("none");
      setNote("");
      setNotice({ kind: "ok", text: "شكرًا، سجلنا استفادتك 🤍" });
    } else {
      setNotice({ kind: "error", text: result.message ?? genericError });
    }
    setBusy(false);
  };

  const submitReport = async () => {
    if (busy) return;
    if (reason === "") {
      setNotice({ kind: "error", text: "اختر سبب البلاغ" });
      return;
    }

    setBusy(true);
    setNotice(null);
    const result = await post(`/api/problems/${problemId}/report`, { reason });

    if (result.ok) {
      reported.add(problemId);
      setPanel("none");
      setReason("");
      setNotice({ kind: "ok", text: "وصل بلاغك، شكرًا لك." });
    } else {
      setNotice({ kind: "error", text: result.message ?? genericError });
    }
    setBusy(false);
  };

  return (
    <section className="actions" aria-label="تفاعل مع المشكلة">
      <p className="actions-stats">
        <Icon name="heart" />
        {formatCount(agreeCount)} تواجههم
        <span aria-hidden="true">·</span>
        {formatCount(benefitCount)} استفادوا منها
      </p>

      <div className="actions-row">
        <button
          type="button"
          className={`retro-button ${hasAgreed ? "retro-primary" : "retro-sun"}`}
          aria-pressed={hasAgreed}
          disabled={busy}
          onClick={toggleAgree}
        >
          <Icon name="heart" />
          {hasAgreed ? "تواجهني ✓ (اضغط للإلغاء)" : "تواجهني نفس المشكلة"}
        </button>

        <button
          type="button"
          className="retro-button retro-paper"
          disabled={hasBenefited}
          aria-expanded={panel === "benefit"}
          onClick={() => togglePanel("benefit")}
        >
          <Icon name="bulb" />
          {hasBenefited ? "سجلنا استفادتك" : "استفدت منها"}
        </button>

        {hasContact && (
          <Link className="retro-button retro-paper" href={`/solve?problem=${problemId}`}>
            <Icon name="spark" />ابتكرت حلًا؟
          </Link>
        )}

        <button
          type="button"
          className="retro-button retro-paper"
          disabled={hasReported}
          aria-expanded={panel === "report"}
          onClick={() => togglePanel("report")}
        >
          {hasReported ? "تم البلاغ" : "بلّغ"}
        </button>
      </div>

      {!hasContact && (
        <p className="actions-note">
          صاحب هذي المشكلة ما ترك وسيلة تواصل، فما نقدر نوصل الحلول له.
        </p>
      )}

      {panel === "benefit" && !hasBenefited && (
        <form
          className="action-panel"
          onSubmit={(event) => {
            event.preventDefault();
            void submitBenefit();
          }}
        >
          <div className="field">
            <label htmlFor="benefit-note">كيف استفدت منها؟ (اختياري)</label>
            <textarea
              id="benefit-note"
              className="input"
              rows={3}
              maxLength={300}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
            <p className="hint">تصل لنا فقط، وما تظهر للناس.</p>
          </div>
          <div className="action-panel-buttons">
            <button type="submit" className="retro-button retro-primary" disabled={busy}>
              {busy ? "جارٍ الإرسال..." : "أرسل"}
            </button>
            <button type="button" className="retro-button retro-paper" onClick={() => setPanel("none")}>
              إلغاء
            </button>
          </div>
        </form>
      )}

      {panel === "report" && !hasReported && (
        <form
          className="action-panel"
          onSubmit={(event) => {
            event.preventDefault();
            void submitReport();
          }}
        >
          <div className="field">
            <label htmlFor="report-reason">سبب البلاغ</label>
            <select
              id="report-reason"
              className="input"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            >
              <option value="" disabled>اختر السبب</option>
              {reportReasons.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="action-panel-buttons">
            <button type="submit" className="retro-button retro-primary" disabled={busy}>
              {busy ? "جارٍ الإرسال..." : "أرسل البلاغ"}
            </button>
            <button type="button" className="retro-button retro-paper" onClick={() => setPanel("none")}>
              إلغاء
            </button>
          </div>
        </form>
      )}

      {notice && (
        <p
          className={notice.kind === "error" ? "field-error" : "form-status"}
          role={notice.kind === "error" ? "alert" : "status"}
        >
          {notice.text}
        </p>
      )}
    </section>
  );
}