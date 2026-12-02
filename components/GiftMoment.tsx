"use client";

import { useEffect, useRef, useState } from "react";
import { useT, type Key } from "@/lib/i18n";
import type { ItemId } from "@/lib/items";
import BusGauge from "./BusGauge";
import Confetti from "./Confetti";
import { DemoChip } from "./Chips";
import { ItemIcon } from "./Items";

export type Gift = { items: ItemId[]; before: number; after: number; goal: number; demo: boolean };

export const WORDS: Key[] = ["word1", "word2", "word3", "word4"];

type Step = "ready" | "flying" | "aboard";

const calm = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The moment after the ticket has printed: the donor puts the gift in the bus themself,
 * sees it arrive, then chooses a kind word that is stamped on the ticket.
 * Nothing here is sent anywhere: the word stays on this screen.
 */
export default function GiftMoment({
  gift,
  word,
  onWord,
  onDone,
}: {
  gift: Gift;
  word: Key | null;
  onWord: (k: Key) => void;
  onDone: () => void;
}) {
  const { t, pct } = useT();
  const [step, setStep] = useState<Step>("ready");
  const [skipped, setSkipped] = useState(false);
  const box = useRef<HTMLElement>(null);
  const wordsTitle = useRef<HTMLHeadingElement>(null);
  const timers = useRef<number[]>([]);

  // Once the ticket has finished printing, bring the one action of this step into view.
  useEffect(() => {
    const list = timers.current;
    list.push(
      window.setTimeout(() => box.current?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "nearest" }), calm() ? 300 : 2900),
    );
    return () => list.forEach((id) => window.clearTimeout(id));
  }, []);

  const deposit = () => {
    if (step !== "ready") return;
    setStep("flying");
    const flight = calm() ? 0 : 950 + gift.items.length * 80;
    timers.current.push(
      window.setTimeout(() => {
        setStep("aboard");
        timers.current.push(
          window.setTimeout(() => {
            wordsTitle.current?.focus({ preventScroll: true });
            box.current?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "nearest" });
          }, 60),
        );
      }, flight),
    );
  };

  const pick = (k: Key) => {
    onWord(k);
    onDone();
  };

  const skip = () => {
    setSkipped(true);
    onDone();
  };

  const level = (millimes: number) => (gift.goal > 0 ? (millimes / gift.goal) * 100 : 0);
  const aboard = step === "aboard";
  const many = gift.items.length > 4;
  const mid = (gift.items.length - 1) / 2;

  return (
    <section className={`moment is-${step}`} ref={box} aria-label={t("momentLabel")}>
      <div className="moment-stage">
        {aboard ? (
          <div className="moment-heart" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="52" height="52">
              <path d="M12 20.5 4.2 12.9a4.9 4.9 0 0 1 0-7 5 5 0 0 1 7 0l.8.8.8-.8a5 5 0 0 1 7 0 4.9 4.9 0 0 1 0 7Z" fill="currentColor" />
            </svg>
          </div>
        ) : (
          <div className={`gift-row${many ? " is-many" : ""}`} aria-hidden="true">
            {gift.items.map((id, i) => (
              <span key={`${id}-${i}`} className="gift" style={{ ["--i" as string]: i, ["--dx" as string]: `${Math.round((mid - i) * (many ? 30 : 44))}px` }}>
                <ItemIcon id={id} size={many ? 40 : 54} />
              </span>
            ))}
          </div>
        )}
        <div className="moment-bus">
          <BusGauge pct={level(aboard ? gift.after : gift.before)} label={t("busAlt")} drop={aboard && !gift.demo} />
        </div>
        {aboard && <Confetti spread={130} fall={150} />}
      </div>

      {!aboard && (
        <>
          <p className="moment-hint">{t("depositHint")}</p>
          <button type="button" className="btn" onClick={deposit} disabled={step === "flying"}>
            {t("depositBtn")}
          </button>
        </>
      )}

      <div className="moment-live" aria-live="polite">
        {aboard && (
          <>
            <p className="aboard">{t("aboard")}</p>
            {!gift.demo && gift.after > gift.before && (
              <p className="gain">
                <span className="num">+{pct(level(gift.after - gift.before))}</span> {t("gain")}
              </p>
            )}
            {gift.demo && (
              <p className="moment-demo">
                {t("sampleNote")} <DemoChip />
              </p>
            )}
          </>
        )}
      </div>

      {aboard && (
        <div className="words">
          <h2 className="words-title" ref={wordsTitle} tabIndex={-1}>
            {t("wordTitle")}
          </h2>
          <div className="word-chips" role="group" aria-label={t("wordTitle")}>
            {WORDS.map((k) => (
              <button key={k} type="button" className={`word-chip${word === k ? " is-on" : ""}`} aria-pressed={word === k} onClick={() => pick(k)}>
                {t(k)}
              </button>
            ))}
          </div>
          {word && (
            <p className="ticket-word in-moment" aria-hidden="true">
              <span className="ticket-word-stamp" key={word}>
                {t(word)}
              </span>
            </p>
          )}
          <p className="words-note" role="status">
            {word ? t("wordStamped") : t("wordNote")}
          </p>
          {!word && !skipped && (
            <button type="button" className="link center" onClick={skip}>
              {t("wordSkip")}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
