"use client";

import { useEffect, useId, useState } from "react";
import { useT } from "@/lib/i18n";
import { formatDT } from "@/lib/items";
import { FAMILY_RE, getFamily, setFamily } from "@/lib/local";

type Props = { mode: "after" | "manage"; donationId?: string | null; claim?: string | null };
type Totals = { total: number; count: number };
type Res = { status: string; code?: string; total?: number; count?: number };
type Note = { tone: "ok" | "bad"; text: string } | null;

async function api(body: object | null, query = ""): Promise<Res> {
  try {
    const res = await fetch(
      `/api/family${query}`,
      body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : undefined,
    );
    return (await res.json()) as Res;
  } catch {
    return { status: "error" };
  }
}

/**
 * A family is only a shared 6-character code: no names, no accounts.
 * "after" is shown under a thank-you ticket and can add that donation to the family.
 * "manage" is shown in the classroom.
 */
export default function FamilyPrompt({ mode, donationId = null, claim = null }: Props) {
  const { t, lang } = useT();
  const inputId = useId();
  const [ready, setReady] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [attached, setAttached] = useState(false);
  const [totals, setTotals] = useState<Totals | null>(null);
  const [note, setNote] = useState<Note>(null);
  const canAttach = Boolean(donationId && claim);
  const dt = lang === "ar" ? "د.ت" : "DT";

  useEffect(() => {
    const saved = getFamily();
    setCode(saved);
    setReady(true);
    if (saved) {
      void api(null, `?code=${saved}`).then((d) => {
        if (d.status === "ok") setTotals({ total: d.total ?? 0, count: d.count ?? 0 });
      });
    }
  }, []);

  function fail(status: string) {
    const text = status === "unknown" || status === "bad" ? t("famBad") : status === "rate" ? t("rateBody") : t("famErr");
    setNote({ tone: "bad", text });
  }

  async function use(raw: string) {
    const c = raw.trim().toUpperCase();
    if (!FAMILY_RE.test(c)) {
      setNote({ tone: "bad", text: t("famBad") });
      return;
    }
    setBusy(true);
    setNote(null);
    const attach = canAttach && !attached;
    const d = attach ? await api({ action: "attach", code: c, donationId, claim }) : await api(null, `?code=${c}`);
    setBusy(false);
    if (d.status !== "ok") {
      fail(d.status);
      return;
    }
    setFamily(c);
    setCode(c);
    setTotals({ total: d.total ?? 0, count: d.count ?? 0 });
    if (attach) setAttached(true);
    setNote({ tone: "ok", text: attach ? t("famAdded") : t("famSaved") });
  }

  async function create() {
    setBusy(true);
    setNote(null);
    const d = await api({ action: "create" });
    setBusy(false);
    if (d.status !== "ok" || !d.code) {
      fail(d.status);
      return;
    }
    await use(d.code);
  }

  async function share() {
    if (!code) return;
    const url = `${window.location.origin}/?famille=${code}`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: t("appName"), text: `${t("famCode")} : ${code}`, url });
      } else {
        await navigator.clipboard.writeText(url);
        setNote({ tone: "ok", text: t("famCopied") });
      }
    } catch {
      // The person closed the share sheet: nothing to report.
    }
  }

  function leave() {
    setFamily(null);
    setCode(null);
    setTotals(null);
    setAttached(false);
    setNote(null);
  }

  if (!ready) return null;

  const asking = mode === "after" && canAttach && !attached;
  const heading = code ? (asking ? t("famAsk") : t("famTitle")) : mode === "after" ? t("famHave") : t("famTitle");

  return (
    <section className="card fam" aria-label={t("famTitle")}>
      <h2>{heading}</h2>

      {code ? (
        <>
          <p className="fam-code" aria-label={`${t("famCode")} ${code.split("").join(" ")}`}>
            {code}
          </p>
          {totals && (
            <p className="fam-total">
              {t("famTotal")} :{" "}
              <strong>
                <span className="num">{formatDT(totals.total)}</span> {dt}
              </strong>{" "}
              · <span className="num">{totals.count}</span> {t("tickets")}
            </p>
          )}
          {asking && (
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => void use(code)}>
              {t("famYes")}
            </button>
          )}
          {!asking && (
            <button type="button" className="btn btn-ghost" onClick={() => void share()}>
              {t("famShare")}
            </button>
          )}
          {mode === "manage" && (
            <button type="button" className="link center" onClick={leave}>
              {t("famLeave")}
            </button>
          )}
        </>
      ) : (
        <>
          <p>{t("famExplain")}</p>
          <form
            className="fam-form"
            onSubmit={(e) => {
              e.preventDefault();
              void use(input);
            }}
          >
            <label htmlFor={inputId}>{t("famCode")}</label>
            <input
              id={inputId}
              className="input"
              value={input}
              onChange={(e) => setInput(e.target.value.toUpperCase().slice(0, 6))}
              placeholder={t("famPlaceholder")}
              maxLength={6}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
            />
            <button type="submit" className="btn btn-ghost" disabled={busy || input.trim().length !== 6}>
              {canAttach ? t("famAdd") : t("famJoin")}
            </button>
          </form>
          <button type="button" className="link center" disabled={busy} onClick={() => void create()}>
            {t("famCreate")}
          </button>
        </>
      )}

      <p className={`fam-note${note ? ` ${note.tone}` : ""}`} role="status">
        {note?.text}
      </p>
    </section>
  );
}
