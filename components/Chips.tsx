"use client";

import { useT } from "@/lib/i18n";

/** Marks every number or equivalence invented for the prototype. */
export function DemoChip({ onDark = false }: { onDark?: boolean }) {
  const { t } = useT();
  return <span className={`chip chip-demo${onDark ? " on-dark" : ""}`}>{t("demo")}</span>;
}

/** Marks every fact taken from the official site. */
export function SourceChip() {
  const { t } = useT();
  return <span className="chip chip-source">{t("source")}</span>;
}
