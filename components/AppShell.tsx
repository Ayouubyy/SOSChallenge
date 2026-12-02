"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useT, type Key } from "@/lib/i18n";
import { ITEM_CREDITS } from "@/lib/itemImages";
import ChatSheet from "./ChatSheet";

const ICONS: Record<string, ReactNode> = {
  scan: (
    <>
      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  classe: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M8 20h8M12 16v4" />
    </>
  ),
  bus: (
    <>
      <rect x="3" y="5" width="18" height="12" rx="3" />
      <path d="M3 12h18" />
      <circle cx="7.5" cy="18.5" r="1.5" />
      <circle cx="16.5" cy="18.5" r="1.5" />
    </>
  ),
  op: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M10.5 9.5 12.5 8v8" />
    </>
  ),
};

const TABS: { href: string; icon: string; label: Key }[] = [
  { href: "/", icon: "scan", label: "navScan" },
  { href: "/classe", icon: "classe", label: "navClass" },
  { href: "/bus", icon: "bus", label: "navBus" },
  { href: "/operation", icon: "op", label: "navOp" },
];

export default function AppShell({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useT();
  const pathname = usePathname();

  return (
    <>
      <p className="banner" role="note">
        {t("banner")}
      </p>
      <header className="header">
        <Link href="/" className="logo-plate" aria-label={t("appName")}>
          {/* Official logo, unchanged, from sosve.tn */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-sos.png" alt={t("logoAlt")} width={500} height={209} />
        </Link>
        <span className="brand">{t("appName")}</span>
        <div className="lang" role="group" aria-label="Langue / اللغة">
          <button type="button" aria-pressed={lang === "fr"} onClick={() => setLang("fr")} lang="fr">
            FR
          </button>
          <button type="button" aria-pressed={lang === "ar"} onClick={() => setLang("ar")} lang="ar">
            ع
          </button>
        </div>
      </header>

      <nav className="nav" aria-label="Navigation">
        {TABS.map((tab) => {
          const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
          return (
            <Link key={tab.href} href={tab.href} aria-current={active ? "page" : undefined}>
              <span className="nav-ic">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {ICONS[tab.icon]}
                </svg>
              </span>
              <span>{t(tab.label)}</span>
            </Link>
          );
        })}
      </nav>

      <main>{children}</main>
      <ChatSheet />

      <footer className="footer">
        <p>{t("footReal")}</p>
        <p>{t("footData")}</p>
        <p>
          {t("footCode")}
          {ITEM_CREDITS.length > 0 && (
            <>
              {" "}
              Illustrations Unsplash :{" "}
              {ITEM_CREDITS.map((c, i) => (
                <span key={c.url}>
                  {i > 0 && ", "}
                  <a href={c.url} target="_blank" rel="noopener noreferrer">
                    {c.author}
                  </a>
                </span>
              ))}
              .
            </>
          )}
        </p>
        <p>
          {t("footOfficial")}{" "}
          <a href="https://www.sosve.tn" target="_blank" rel="noopener noreferrer">
            sosve.tn
          </a>
        </p>
      </footer>
    </>
  );
}
