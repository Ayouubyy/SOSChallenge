"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { useT, type Key } from "@/lib/i18n";
import type { ItemId } from "@/lib/items";
import { addDonation, FAMILY_RE, setFamily, setLastGain } from "@/lib/local";
import Ticket from "@/components/Ticket";
import FamilyPrompt from "@/components/FamilyPrompt";
import GiftMoment from "@/components/GiftMoment";
import Letter from "@/components/Letter";
import Confetti from "@/components/Confetti";
import { DemoChip } from "@/components/Chips";

type Ok = {
  status: "ok";
  demo: boolean;
  amount: number;
  items: ItemId[];
  before: number;
  after: number;
  goal: number;
  donationId: string | null;
  claim: string | null;
  ticketNo: string;
};

type Phase = { k: "idle" } | { k: "reading" } | { k: "thanks"; r: Ok } | { k: "problem"; status: string };

type Problem = { title: Key; body: Key; next: "retry" | "another" | "operation" | "sample" };

const PROBLEMS: Record<string, Problem> = {
  duplicate: { title: "dupTitle", body: "dupBody", next: "another" },
  no_line: { title: "noLineTitle", body: "noLineBody", next: "operation" },
  unreadable: { title: "blurTitle", body: "blurBody", next: "retry" },
  not_receipt: { title: "notReceiptTitle", body: "notReceiptBody", next: "retry" },
  rate: { title: "rateTitle", body: "rateBody", next: "retry" },
  too_large: { title: "bigTitle", body: "bigBody", next: "retry" },
  setup: { title: "setupTitle", body: "setupBody", next: "sample" },
};
const OTHER: Problem = { title: "errTitle", body: "errBody", next: "retry" };

// Shown one after the other while the photo is read, so the wait feels alive. The last one stays.
const READING_STEPS: Key[] = ["reading1", "reading2", "reading3"];

/** Shrinks the photo on the phone before it leaves: faster on mobile data, and the upright orientation is baked in. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bmp.width * scale));
    canvas.height = Math.max(1, Math.round(bmp.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
    return blob ?? file;
  } catch {
    return file;
  }
}

export default function ScanPage() {
  const { t } = useT();
  const [phase, setPhase] = useState<Phase>({ k: "idle" });
  const [familySaved, setFamilySaved] = useState(false);
  const [readStep, setReadStep] = useState(0);
  const [word, setWord] = useState<Key | null>(null);
  const [momentDone, setMomentDone] = useState(false);
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);

  // A shared family link looks like /?famille=CODE : remember the code, then clean the address bar.
  useEffect(() => {
    const code = (new URLSearchParams(window.location.search).get("famille") || "").toUpperCase();
    if (!FAMILY_RE.test(code)) return;
    window.history.replaceState(null, "", window.location.pathname);
    fetch(`/api/family?code=${code}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.status === "ok") {
          setFamily(code);
          setFamilySaved(true);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (phase.k === "thanks" || phase.k === "problem") {
      window.scrollTo(0, 0);
      top.current?.focus({ preventScroll: true });
    }
  }, [phase.k]);

  // While the photo is read, the three short lines follow each other and the last one stays.
  useEffect(() => {
    if (phase.k !== "reading") return;
    setReadStep(0);
    const id = window.setInterval(() => setReadStep((n) => Math.min(n + 1, READING_STEPS.length - 1)), 2500);
    return () => window.clearInterval(id);
  }, [phase.k]);

  const send = useCallback(async (fd: FormData, minMs = 0) => {
    setPhase({ k: "reading" });
    setWord(null);
    setMomentDone(false);
    const started = Date.now();
    let next: Phase;
    try {
      const res = await fetch("/api/scan", { method: "POST", body: fd });
      const data = (await res.json().catch(() => null)) as Ok | { status: string } | null;
      if (data && data.status === "ok") {
        const r = data as Ok;
        if (!r.demo) {
          addDonation({
            id: r.donationId ?? String(Date.now()),
            amount: r.amount,
            items: r.items,
            at: new Date().toISOString(),
            claim: r.claim ?? undefined,
          });
          setLastGain({ before: r.before, after: r.after, goal: r.goal });
        }
        next = { k: "thanks", r };
      } else {
        next = { k: "problem", status: data?.status ?? "error" };
      }
    } catch {
      next = { k: "problem", status: "error" };
    }
    const wait = minMs - (Date.now() - started);
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    setPhase(next);
  }, []);

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhase({ k: "reading" });
    const blob = await shrink(file);
    const fd = new FormData();
    fd.append("image", blob, "ticket.jpg");
    void send(fd);
  };

  const sample = () => {
    const fd = new FormData();
    fd.append("sample", "1");
    void send(fd, 1100);
  };

  const openCamera = () => camera.current?.click();
  const openGallery = () => gallery.current?.click();

  return (
    <>
      <input ref={camera} className="sr-only" type="file" accept="image/*" capture="environment" onChange={onFile} tabIndex={-1} aria-hidden="true" />
      <input ref={gallery} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile} tabIndex={-1} aria-hidden="true" />

      {phase.k === "idle" && (
        <div>
          <h1>{t("homeTitle")}</h1>
          <p className="lead">{t("homeSub")}</p>

          <div className="mini" aria-hidden="true">
            <div className="mini-shadow">
              <div className="mini-paper">
                <span className="bar" style={{ width: "55%" }} />
                <span className="bar" style={{ width: "82%" }} />
                <span className="bar" style={{ width: "68%" }} />
                <div className="mini-don">
                  <span>{t("miniLine")}</span>
                  <span className="num">1.000</span>
                </div>
                <span className="bar" style={{ width: "74%" }} />
                <span className="bar" style={{ width: "40%" }} />
              </div>
            </div>
          </div>

          <button type="button" className="btn" onClick={openCamera}>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
            {t("scanBtn")}
          </button>
          <p className="hint">{t("anyAngle")}</p>

          <div className="alt-actions">
            <button type="button" className="link" onClick={openGallery}>
              {t("galleryLink")}
            </button>
            <button type="button" className="link" onClick={sample}>
              {t("sampleLink")} <DemoChip />
            </button>
          </div>

          {familySaved && (
            <p className="toast" role="status">
              {t("famSaved")}
            </p>
          )}
        </div>
      )}

      {phase.k === "reading" && (
        <div className="reading">
          <div className="scan-box" aria-hidden="true">
            <span className="bar" style={{ width: "60%" }} />
            <span className="bar" style={{ width: "90%" }} />
            <span className="bar" style={{ width: "75%" }} />
            <span className="bar" style={{ width: "85%" }} />
            <span className="bar" style={{ width: "50%" }} />
            <span className="bar" style={{ width: "80%" }} />
            <span className="bar" style={{ width: "65%" }} />
            <span className="scan-line" />
          </div>
          <div role="status">
            <h1>{t("readingTitle")}</h1>
            <p>{t("readingSub")}</p>
          </div>
          <p className="reading-step" aria-live="polite">
            <span key={readStep}>{t(READING_STEPS[readStep] ?? "reading3")}</span>
          </p>
          <div className="reading-dots" aria-hidden="true">
            {READING_STEPS.map((k, i) => (
              <span key={k} className={i <= readStep ? "is-on" : undefined} />
            ))}
          </div>
        </div>
      )}

      {phase.k === "thanks" && (
        <div className="thanks" ref={top} tabIndex={-1}>
          <Confetti delay={2.1} />
          <Ticket amount={phase.r.amount} items={phase.r.items} ticketNo={phase.r.ticketNo} demo={phase.r.demo} word={word ? t(word) : null} />
          <GiftMoment
            key={`${phase.r.ticketNo}-${phase.r.donationId ?? "demo"}`}
            gift={{ items: phase.r.items, before: phase.r.before, after: phase.r.after, goal: phase.r.goal, demo: phase.r.demo }}
            word={word}
            onWord={setWord}
            onDone={() => setMomentDone(true)}
          />
          <Letter />
          {momentDone && (
            <div className="after-moment">
              <Link href="/bus" className="btn">
                {t("seeBus")}
              </Link>
              <FamilyPrompt mode="after" donationId={phase.r.donationId} claim={phase.r.claim} />
            </div>
          )}
          <button type="button" className="link center" onClick={() => setPhase({ k: "idle" })}>
            {t("scanAnother")}
          </button>
        </div>
      )}

      {phase.k === "problem" &&
        (() => {
          const p = PROBLEMS[phase.status] ?? OTHER;
          return (
            <div className="notice" ref={top} tabIndex={-1} role="alert">
              <h1>{t(p.title)}</h1>
              <p>{t(p.body)}</p>
              {p.next === "retry" && (
                <button type="button" className="btn" onClick={openCamera}>
                  {t("retry")}
                </button>
              )}
              {p.next === "another" && (
                <button type="button" className="btn" onClick={openCamera}>
                  {t("scanAnother")}
                </button>
              )}
              {p.next === "operation" && (
                <Link href="/operation" className="btn">
                  {t("understandOp")}
                </Link>
              )}
              {p.next === "sample" && (
                <button type="button" className="btn" onClick={sample}>
                  {t("sampleLink")}
                </button>
              )}
              <button type="button" className="link center" onClick={p.next === "operation" ? openCamera : openGallery}>
                {p.next === "operation" ? t("retry") : t("galleryLink")}
              </button>
            </div>
          );
        })()}
    </>
  );
}
