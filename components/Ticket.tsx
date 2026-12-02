"use client";

import { useT, type Key } from "@/lib/i18n";
import { formatDT, tierOf, type ItemId } from "@/lib/items";
import { ItemArt, ItemIcon } from "./Items";
import { DemoChip } from "./Chips";

type Props = { amount: number; items: ItemId[]; ticketNo: string; demo?: boolean; animate?: boolean; word?: string | null };

export default function Ticket({ amount, items, ticketNo, demo = false, animate = true, word = null }: Props) {
  const { t, lang } = useT();
  const tier = tierOf(amount);
  const names = items.map((id) => t(`item_${id}` as Key));
  const list =
    names.length <= 1 ? names[0] : `${names.slice(0, -1).join(lang === "ar" ? "، " : ", ")} ${t("and")} ${names[names.length - 1]}`;
  const date = new Date().toLocaleDateString("fr-TN", { day: "2-digit", month: "2-digit", year: "numeric" });
  const size = items.length === 1 ? 160 : items.length <= 3 ? 92 : 68;

  return (
    <div className={`printer${animate ? " is-printing" : ""}`}>
      <div className="printer-slot" aria-hidden="true" />
      <div className="ticket-wrap">
        <article className="ticket" aria-label={t("ticketTitle")}>
          <h1 className="ticket-title">{t("ticketTitle")}</h1>
          <p className="ticket-meta">
            <span>{t("ticketNo")} </span>
            <span className="num">{ticketNo}</span>
            <span> · </span>
            <span className="num">{date}</span>
          </p>

          <hr className="dash" />

          <p className="ticket-amount line" style={{ ["--i" as string]: 1 }}>
            <span>{t("yourGift")}</span>
            <span>
              <span className="num">{formatDT(amount)}</span> {lang === "ar" ? "د.ت" : "DT"}
            </span>
          </p>

          <hr className="dash" />

          <p className="ticket-example line" style={{ ["--i" as string]: 2 }}>
            {t("forExample")} <DemoChip />
          </p>

          <div className={`ticket-items n${Math.min(items.length, 7)} line`} style={{ ["--i" as string]: 3 }}>
            {items.map((id, i) =>
              items.length === 1 ? (
                <ItemArt key={`${id}-${i}`} id={id} size={size} title={names[i]} />
              ) : (
                <ItemIcon key={`${id}-${i}`} id={id} size={size} title={names[i]} />
              ),
            )}
          </div>
          <p className="ticket-list line" style={{ ["--i" as string]: 4 }}>
            {list}
          </p>

          <hr className="dash" />

          <p className="ticket-thanks">
            <svg className="heart" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
              <path
                d="M12 20.5 4.2 12.9a4.9 4.9 0 0 1 0-7 5 5 0 0 1 7 0l.8.8.8-.8a5 5 0 0 1 7 0 4.9 4.9 0 0 1 0 7Z"
                fill="currentColor"
              />
            </svg>
            <span>{t(`thanks${tier}` as Key)}</span>
          </p>

          {word && (
            <p className="ticket-word" key={word}>
              <span className="sr-only">{t("wordOnTicket")} : </span>
              <span className="ticket-word-stamp">{word}</span>
            </p>
          )}

          <div className="barcode" aria-hidden="true" />
          {demo && <p className="ticket-note">{t("sampleNote")}</p>}
        </article>
      </div>
    </div>
  );
}
