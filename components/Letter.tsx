"use client";

import { useId } from "react";
import { useT } from "@/lib/i18n";
import "./letter.css";

/**
 * A short thank-you letter, shown after every scan whatever the amount.
 * It says why small gifts matter. It carries no figure and names nobody.
 */
export default function Letter() {
  const { t } = useT();
  const titleId = useId();

  return (
    <section className="letter" aria-labelledby={titleId}>
      <h2 id={titleId} className="letter-title">
        {t("letterTitle")}
      </h2>
      <p className="letter-hello">{t("letterHello")}</p>
      <p>{t("letter1")}</p>
      <p>{t("letter2")}</p>
      <p>{t("letter3")}</p>
      <div className="letter-foot">
        <p className="letter-sign">{t("letterSign")}</p>
        <span className="letter-seal" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <path
              fill="currentColor"
              d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 2.8 4.5 6.4 4.5c2 0 3.6 1 5.6 3.2 2-2.2 3.6-3.2 5.6-3.2 3.6 0 5.5 3.8 4 7.2C19.5 16.4 12 21 12 21z"
            />
          </svg>
        </span>
      </div>
      <p className="letter-note">{t("letterNote")}</p>
    </section>
  );
}
