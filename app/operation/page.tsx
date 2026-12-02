"use client";

import Link from "next/link";
import { useT, type Key } from "@/lib/i18n";
import { SourceChip } from "@/components/Chips";

const STEPS: { title: Key; body: Key; proto?: boolean }[] = [
  { title: "step1t", body: "step1b" },
  { title: "step2t", body: "step2b" },
  { title: "step3t", body: "step3b" },
  { title: "step4t", body: "step4b", proto: true },
];

// Figures published on sosve.tn.
const FACTS: { fr: string; ar: string; label: Key }[] = [
  { fr: "60 000+", ar: "+60,000", label: "fact60" },
  { fr: "10 800", ar: "10,800", label: "fact108" },
  { fr: "12 500+", ar: "+12,500", label: "fact125" },
  { fr: "2 800+", ar: "+2,800", label: "fact28" },
  { fr: "13", ar: "13", label: "fact13" },
];

export default function OperationPage() {
  const { t, lang } = useT();

  return (
    <div>
      <h1>{t("opTitle")}</h1>
      <p className="lead">{t("opLead")}</p>

      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <span className="step-n num" aria-hidden="true">
              {i + 1}
            </span>
            <div>
              <h2>{t(s.title)}</h2>
              <p>{t(s.body)}</p>
              {s.proto ? <span className="chip chip-demo">{t("opProto")}</span> : <SourceChip />}
            </div>
          </li>
        ))}
      </ol>

      <section className="where">
        <h2>{t("opWhere")}</h2>
        <p>
          {t("opWhereBody")} <SourceChip />
        </p>
        <dl className="facts">
          {FACTS.map((f) => (
            <div key={f.label}>
              <dt className="num">{f[lang]}</dt>
              <dd>{t(f.label)}</dd>
            </div>
          ))}
        </dl>
        <p className="fine">
          {t("opDates")} <SourceChip />
        </p>
      </section>

      <Link href="/" className="btn">
        {t("scanBtn")}
      </Link>
    </div>
  );
}
