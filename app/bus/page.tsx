"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { GOAL_MILLIMES, MILESTONES, SEED_MILLIMES, formatDT, pctOf } from "@/lib/items";
import { takeLastGain, type Gain } from "@/lib/local";
import BusGauge from "@/components/BusGauge";
import { ItemIcon } from "@/components/Items";
import { DemoChip } from "@/components/Chips";

/** Counts the displayed number up to its target, so the figure moves with the liquid. */
function useEased(target: number | null, ms = 1800): number | null {
  const [value, setValue] = useState<number | null>(null);
  const last = useRef<number>(0);

  useEffect(() => {
    if (target === null) return;
    const from = last.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || from === target) {
      last.current = target;
      setValue(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      const eased = 1 - Math.pow(1 - k, 3);
      const v = from + (target - from) * eased;
      last.current = v;
      setValue(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);

  return value;
}

export default function BusPage() {
  const { t, pct } = useT();
  const [sum, setSum] = useState<{ total: number; goal: number } | null>(null);
  const [level, setLevel] = useState<number | null>(null);
  const [gain, setGain] = useState<Gain | null>(null);
  const [drop, setDrop] = useState(false);
  const [gainShown, setGainShown] = useState(false);
  const taken = useRef<Gain | null | undefined>(undefined);
  const shown = useEased(level);

  useEffect(() => {
    if (taken.current === undefined) taken.current = takeLastGain();
    const g = taken.current;
    let alive = true;
    const timers: number[] = [];

    (async () => {
      let total = SEED_MILLIMES;
      let goal = GOAL_MILLIMES;
      try {
        const d = await (await fetch("/api/stats", { cache: "no-store" })).json();
        if (typeof d?.total === "number") total = d.total;
        if (typeof d?.goal === "number" && d.goal > 0) goal = d.goal;
      } catch {
        // Offline: show the starting level rather than an empty bus.
      }
      if (!alive) return;

      if (g && g.after > g.before) {
        total = Math.max(total, g.after);
        setSum({ total, goal });
        setGain(g);
        setLevel(pctOf(g.before, goal));
        timers.push(window.setTimeout(() => alive && setDrop(true), 1900));
        timers.push(
          window.setTimeout(() => {
            if (!alive) return;
            setLevel(pctOf(total, goal));
            setGainShown(true);
          }, 2600),
        );
      } else {
        setSum({ total, goal });
        setLevel(pctOf(total, goal));
      }
    })();

    return () => {
      alive = false;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const current = level ?? 0;
  const rail = Math.max(0, Math.min(1, (current - 25) / 75));
  const before = gain && sum ? pctOf(gain.before, sum.goal) : null;

  return (
    <div>
      <h1>{t("busTitle")}</h1>
      <p className="lead">{t("busSub")}</p>

      <BusGauge pct={current} label={t("busAlt")} drop={drop} />

      <p className="pct-big num">{shown === null ? "…" : pct(shown)}</p>
      <p className="pct-label">
        {t("busOf")} <DemoChip />
      </p>
      {gainShown && gain && sum && (
        <p className="gain" role="status">
          <span className="num">+{pct(((gain.after - gain.before) / sum.goal) * 100)}</span> {t("gain")}
        </p>
      )}

      <ol className="stops" style={{ ["--p" as string]: `${rail * 100}%` }}>
        {MILESTONES.map((m) => {
          const open = current >= m.pct;
          const fresh = open && gainShown && before !== null && before < m.pct;
          return (
            <li key={m.key} className={`stop${open ? " is-open" : ""}${fresh ? " is-new" : ""}`}>
              <span className="stop-ic">
                <ItemIcon id={m.item} size={36} />
              </span>
              <span className="stop-name">{t(m.key)}</span>
              <span className="num">{m.pct} %</span>
              <span className="stop-state">{open ? t("unlocked") : t("locked")}</span>
            </li>
          );
        })}
      </ol>

      <Link href="/" className="btn">
        {t("scanBtn")}
      </Link>

      <p className="fine">
        {sum && (
          <>
            <span className="num">
              {formatDT(sum.total)} / {formatDT(sum.goal)} DT
            </span>{" "}
            ·{" "}
          </>
        )}
        {t("counterDemo")}
      </p>
    </div>
  );
}
