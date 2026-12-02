"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useT, type Key } from "@/lib/i18n";
import { ALL_ITEMS, formatDT, type ItemId } from "@/lib/items";
import { getDonations, type LocalDonation } from "@/lib/local";
import { ItemIcon } from "@/components/Items";
import FamilyPrompt from "@/components/FamilyPrompt";
import AccountPanel from "@/components/AccountPanel";

export default function ClassPage() {
  const { t, lang } = useT();
  const [list, setList] = useState<LocalDonation[] | null>(null);

  useEffect(() => {
    setList(getDonations());
  }, []);

  const donations = (list ?? []).filter((d) => d && Number.isFinite(d.amount) && Array.isArray(d.items));
  const total = donations.reduce((s, d) => s + d.amount, 0);
  const items: ItemId[] = donations.flatMap((d) => d.items).filter((id) => ALL_ITEMS.includes(id));
  const desks = Math.max(8, Math.ceil(items.length / 4) * 4);
  const dt = lang === "ar" ? "د.ت" : "DT";

  return (
    <div>
      <h1>{t("classTitle")}</h1>
      <p className="lead">{t("classSub")}</p>

      <section className="board" aria-label={t("classTotal")}>
        <p>{t("classTotal")}</p>
        <p className="board-total">
          <span className="num">{formatDT(total)}</span> {dt}
        </p>
        <p>
          <span className="num">{donations.length}</span> {t("tickets")}
        </p>
      </section>

      <ul className="desks">
        {Array.from({ length: desks }, (_, i) => {
          const id = items[i];
          return id ? (
            <li key={i} className="desk">
              <ItemIcon id={id} size={56} title={t(`item_${id}` as Key)} />
            </li>
          ) : (
            <li key={i} className="desk is-empty" aria-hidden="true" />
          );
        })}
      </ul>

      {list !== null && items.length === 0 && (
        <>
          <p className="empty">{t("classEmpty")}</p>
          <Link href="/" className="btn">
            {t("scanBtn")}
          </Link>
        </>
      )}

      <FamilyPrompt mode="manage" />
      <AccountPanel onSync={() => setList(getDonations())} />
      <p className="fine">{t("onThisPhone")}</p>
    </div>
  );
}
