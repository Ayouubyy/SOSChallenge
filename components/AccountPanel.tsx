"use client";

import { useEffect, useId, useState } from "react";
import { useT } from "@/lib/i18n";
import { ALL_ITEMS, type ItemId } from "@/lib/items";
import { addDonation, getDonations } from "@/lib/local";
import "./account.css";

type Remote = { id: string; amount: number; items: string[]; at: string };
type Res = { status: string; name?: string; donations?: Remote[] };
type Note = { tone: "ok" | "bad"; text: string } | null;

// The account's own words live here so this optional feature stays in one place.
const TEXT = {
  fr: {
    title: "Mon compte (facultatif)",
    why: "Sans compte, votre classe reste sur ce téléphone. Avec un compte, vous la retrouvez sur n'importe quel appareil.",
    open: "Créer un compte ou me connecter",
    name: "Votre nom ou surnom",
    nameHint: "3 à 24 caractères. Pas d'e-mail, pas de numéro de téléphone.",
    password: "Mot de passe",
    passHint: "8 caractères au moins.",
    show: "Afficher le mot de passe",
    signup: "Créer mon compte",
    signin: "Me connecter",
    toSignin: "J'ai déjà un compte",
    toSignup: "Je n'ai pas encore de compte",
    hello: "Bonjour",
    synced: "Vos tickets de merci vous suivent sur tous vos appareils.",
    signout: "Me déconnecter",
    remove: "Supprimer mon compte",
    removeSure: "Oui, supprimer mon compte",
    removeNote: "Vos dons restent comptés dans le bus, sans lien avec vous.",
    cancel: "Annuler",
    bad: "Vérifiez le nom (3 à 24 caractères) et le mot de passe (8 caractères au moins).",
    taken: "Ce nom est déjà pris. Choisissez-en un autre, ou connectez-vous.",
    wrong: "Nom ou mot de passe incorrect.",
    rate: "Trop d'essais. Réessayez dans quelques minutes.",
    error: "Cela n'a pas fonctionné. Réessayez dans un instant.",
    created: "Compte créé. Bienvenue !",
    back: "Vous êtes connecté.",
    out: "Vous êtes déconnecté.",
    removed: "Compte supprimé.",
  },
  ar: {
    title: "حسابي (اختياري)",
    why: "بدون حساب، يبقى قسمك على هذا الهاتف. مع حساب، تجده على أي جهاز.",
    open: "إنشاء حساب أو تسجيل الدخول",
    name: "اسمك أو لقبك",
    nameHint: "من 3 إلى 24 حرفا. بلا بريد إلكتروني وبلا رقم هاتف.",
    password: "كلمة السر",
    passHint: "8 أحرف على الأقل.",
    show: "إظهار كلمة السر",
    signup: "إنشاء حسابي",
    signin: "تسجيل الدخول",
    toSignin: "لدي حساب",
    toSignup: "ليس لدي حساب بعد",
    hello: "مرحبا",
    synced: "وصولات الشكر ترافقك على كل أجهزتك.",
    signout: "تسجيل الخروج",
    remove: "حذف حسابي",
    removeSure: "نعم، احذف حسابي",
    removeNote: "تبرعاتك تبقى محسوبة في الحافلة، دون أي ربط بك.",
    cancel: "إلغاء",
    bad: "تحقق من الاسم (من 3 إلى 24 حرفا) ومن كلمة السر (8 أحرف على الأقل).",
    taken: "هذا الاسم مستعمل. اختر اسما آخر أو سجل الدخول.",
    wrong: "الاسم أو كلمة السر غير صحيحة.",
    rate: "محاولات كثيرة. أعد المحاولة بعد بضع دقائق.",
    error: "لم ينجح الأمر. أعد المحاولة بعد لحظة.",
    created: "تم إنشاء الحساب. مرحبا بك!",
    back: "تم تسجيل الدخول.",
    out: "تم تسجيل الخروج.",
    removed: "تم حذف الحساب.",
  },
} as const;

async function api(body: object | null): Promise<Res> {
  try {
    const res = await fetch(
      "/api/account",
      body
        ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
        : { cache: "no-store" },
    );
    return (await res.json()) as Res;
  } catch {
    return { status: "error" };
  }
}

/** Copies the account's gifts into this phone's memory, so the classroom shows them. */
function mergeIntoPhone(remote: Remote[] | undefined) {
  const known = new Set(getDonations().map((d) => d.id));
  for (const d of remote ?? []) {
    if (known.has(d.id)) continue;
    const items = d.items.filter((i): i is ItemId => ALL_ITEMS.includes(i as ItemId));
    if (items.length) addDonation({ id: d.id, amount: d.amount, items, at: d.at });
  }
}

/**
 * Optional account: a chosen name and a password, nothing else.
 * `onSync` is called whenever the phone's list of gifts may have changed.
 */
export default function AccountPanel({ onSync }: { onSync?: () => void }) {
  const { lang } = useT();
  const x = TEXT[lang === "ar" ? "ar" : "fr"];
  const nameId = useId();
  const passId = useId();
  const [ready, setReady] = useState(false);
  const [who, setWho] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  const [note, setNote] = useState<Note>(null);

  useEffect(() => {
    void api(null).then((d) => {
      if (d.status === "ok" && d.name) {
        setWho(d.name);
        mergeIntoPhone(d.donations);
        onSync?.();
      }
      setReady(true);
    });
    // Runs once: the parent's callback is stable enough for this one-time sync.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit() {
    if (name.trim().length < 3 || password.length < 8) {
      setNote({ tone: "bad", text: x.bad });
      return;
    }
    setBusy(true);
    setNote(null);
    // Gifts already scanned on this phone join the account, each proven by its own claim token.
    const claims = getDonations()
      .filter((d) => d.claim)
      .map((d) => ({ id: d.id, claim: d.claim, items: d.items }));
    const d = await api({ action: mode, name, password, claims });
    setBusy(false);
    if (d.status !== "ok" || !d.name) {
      const key = d.status === "taken" || d.status === "wrong" || d.status === "rate" || d.status === "bad" ? d.status : "error";
      setNote({ tone: "bad", text: x[key] });
      return;
    }
    setWho(d.name);
    setPassword("");
    setOpen(false);
    mergeIntoPhone(d.donations);
    onSync?.();
    setNote({ tone: "ok", text: mode === "signup" ? x.created : x.back });
  }

  async function leave(action: "signout" | "delete") {
    setBusy(true);
    const d = await api({ action });
    setBusy(false);
    if (d.status !== "ok") {
      setNote({ tone: "bad", text: x.error });
      return;
    }
    setWho(null);
    setSure(false);
    setNote({ tone: "ok", text: action === "delete" ? x.removed : x.out });
  }

  if (!ready) return null;

  return (
    <section className="card fam account" aria-label={x.title}>
      <h2>{x.title}</h2>

      {who ? (
        <>
          <p className="account-hello">
            {x.hello}, <strong>{who}</strong>
          </p>
          <p>{x.synced}</p>
          <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => void leave("signout")}>
            {x.signout}
          </button>
          {sure ? (
            <div className="account-sure">
              <p>{x.removeNote}</p>
              <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => void leave("delete")}>
                {x.removeSure}
              </button>
              <button type="button" className="link center" onClick={() => setSure(false)}>
                {x.cancel}
              </button>
            </div>
          ) : (
            <button type="button" className="link center" onClick={() => setSure(true)}>
              {x.remove}
            </button>
          )}
        </>
      ) : open ? (
        <form
          className="fam-form"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <label htmlFor={nameId}>{x.name}</label>
          <input
            id={nameId}
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 24))}
            maxLength={24}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            aria-describedby={`${nameId}-hint`}
          />
          <p className="account-hint" id={`${nameId}-hint`}>
            {x.nameHint}
          </p>

          <label htmlFor={passId}>{x.password}</label>
          <input
            id={passId}
            className="input"
            type={show ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value.slice(0, 72))}
            maxLength={72}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            aria-describedby={`${passId}-hint`}
          />
          <p className="account-hint" id={`${passId}-hint`}>
            {x.passHint}
          </p>
          <label className="account-show">
            <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> {x.show}
          </label>

          <button type="submit" className="btn" disabled={busy}>
            {mode === "signup" ? x.signup : x.signin}
          </button>
          <button
            type="button"
            className="link center"
            onClick={() => {
              setMode(mode === "signup" ? "signin" : "signup");
              setNote(null);
            }}
          >
            {mode === "signup" ? x.toSignin : x.toSignup}
          </button>
        </form>
      ) : (
        <>
          <p>{x.why}</p>
          <button type="button" className="btn btn-ghost" onClick={() => setOpen(true)}>
            {x.open}
          </button>
        </>
      )}

      <p className={`fam-note${note ? ` ${note.tone}` : ""}`} role="status">
        {note?.text}
      </p>
    </section>
  );
}
