"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useT, type Key } from "@/lib/i18n";

type Msg = { role: "user" | "assistant"; text: string };

const SUGGESTED: Key[] = ["chatQ1", "chatQ2", "chatQ3"];

/** Optional helper. Answers come from the server, which only knows facts read on sosve.tn. */
export default function ChatSheet() {
  const { t, lang } = useT();
  const titleId = useId();
  const inputId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const el = log.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, busy]);

  async function ask(text: string) {
    const q = text.trim().slice(0, 300);
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", text: q }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    let reply = t("chatErr");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, messages: next.slice(-8) }),
      });
      const d = await res.json();
      if (d?.status === "ok" && typeof d.reply === "string") reply = d.reply;
      else if (d?.status === "rate") reply = t("rateBody");
    } catch {
      // Keep the default message.
    }
    setMsgs([...next, { role: "assistant", text: reply }]);
    setBusy(false);
  }

  return (
    <>
      <button type="button" className="chat-fab" onClick={() => dialog.current?.showModal()}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 5h16v11H9l-5 4z" />
        </svg>
        {t("chatOpen")}
      </button>

      <dialog ref={dialog} className="chat" aria-labelledby={titleId}>
        <div className="chat-head">
          <h2 id={titleId}>{t("chatTitle")}</h2>
          <button type="button" className="link" onClick={() => dialog.current?.close()}>
            {t("chatClose")}
          </button>
        </div>
        <p className="chat-hint">{t("chatHint")}</p>

        <div className="chat-log" ref={log} aria-live="polite">
          {msgs.map((m, i) => (
            <p key={i} className={`bubble ${m.role === "user" ? "mine" : "theirs"}`}>
              {m.text}
            </p>
          ))}
          {busy && <p className="bubble theirs">{t("chatThinking")}</p>}
        </div>

        <div className="chat-suggest">
          {SUGGESTED.map((k) => (
            <button key={k} type="button" className="pill" disabled={busy} onClick={() => void ask(t(k))}>
              {t(k)}
            </button>
          ))}
        </div>

        <form
          className="chat-form"
          onSubmit={(e) => {
            e.preventDefault();
            void ask(input);
          }}
        >
          <label className="sr-only" htmlFor={inputId}>
            {t("chatPlaceholder")}
          </label>
          <input
            id={inputId}
            className="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("chatPlaceholder")}
            maxLength={300}
            autoComplete="off"
            enterKeyHint="send"
          />
          <button type="submit" className="btn chat-send" disabled={busy || !input.trim()}>
            {t("chatSend")}
          </button>
        </form>
      </dialog>
    </>
  );
}
