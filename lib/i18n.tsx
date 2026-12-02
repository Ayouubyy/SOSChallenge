"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "fr" | "ar";

const fr = {
  banner: "Prototype de hackathon — ce n'est pas le site officiel de SOS Villages d'Enfants Tunisie",
  appName: "Ticket de merci",
  logoAlt: "Logo officiel de SOS Villages d'Enfants Tunisie",
  navScan: "Scanner",
  navClass: "Ma classe",
  navBus: "Le bus",
  navOp: "1 dinar",

  homeTitle: "Votre dinar est bien arrivé.",
  homeSub: "Prenez votre ticket de caisse en photo. Nous vous montrons ce que devient votre don.",
  scanBtn: "Scanner mon ticket",
  galleryLink: "Choisir une photo du téléphone",
  sampleLink: "Essayer avec un ticket d'exemple",
  anyAngle: "De travers, froissé ou à l'envers : ça marche.",
  miniLine: "Don volontaire SOS",

  readingTitle: "Nous lisons votre ticket…",
  readingSub: "Nous cherchons la ligne « Don volontaire SOS ».",

  ticketTitle: "Ticket de merci",
  ticketNo: "N°",
  yourGift: "Votre don",
  forExample: "Votre don, c'est par exemple",
  demo: "démo",
  source: "source : sosve.tn",
  and: "et",
  item_pencil: "un crayon",
  item_pen: "un stylo",
  item_pencilcase: "une trousse",
  item_notebook: "un cahier",
  item_book: "un livre",
  item_backpack: "un cartable",
  item_bus: "une place dans le bus",
  thanks1: "Tout commence par un dinar. Merci de tout cœur.",
  thanks2: "Votre geste pèse lourd dans un cartable. Merci de tout cœur.",
  thanks3: "C'est toute une rentrée que vous aidez à préparer. Mille mercis.",
  sampleNote: "Ticket d'exemple : il n'est pas ajouté au bus.",
  gain: "grâce à vous",
  seeBus: "Voir le bus se remplir",
  scanAnother: "Scanner un autre ticket",
  reading1: "Photo reçue",
  reading2: "Nous cherchons la ligne du don",
  reading3: "Votre ticket se prépare",
  momentLabel: "Votre cadeau et le bus",
  depositHint: "Votre cadeau attend. À vous de le faire monter à bord.",
  depositBtn: "Déposer mon cadeau dans le bus",
  aboard: "Votre cadeau est à bord. Merci.",
  wordTitle: "Choisissez un mot pour les enfants",
  word1: "Courage",
  word2: "Bonne rentrée",
  word3: "On pense à vous",
  word4: "Bravo",
  wordNote: "Le mot s'imprime sur votre ticket. Dans ce prototype, il n'est pas envoyé.",
  wordStamped: "Votre mot est imprimé sur le ticket. Il reste sur ce téléphone.",
  wordSkip: "Continuer sans mot",
  wordOnTicket: "Votre mot",

  letterTitle: "Un petit mot pour vous",
  letterHello: "Madame, Monsieur,",
  letter1: "Un dinar, tout seul, paraît bien petit. Mais à la caisse, il ne reste jamais seul : il rejoint les dinars des autres clients.",
  letter2: "Ensemble, comme dans notre bus, ils remplissent une trousse, puis un cartable, puis le bus tout entier.",
  letter3: "Ce sont ces petits gestes, répétés par beaucoup de personnes, qui portent toute cette opération. Le vôtre compte vraiment. Merci de tout cœur.",
  letterSign: "L'équipe du prototype Ticket de merci",
  letterNote: "Lettre écrite par ce prototype de hackathon, pas par l'association.",

  dupTitle: "Ce ticket a déjà reçu son merci",
  dupBody: "Chaque ticket compte une seule fois. Merci encore pour votre don.",
  noLineTitle: "Pas de ligne « Don volontaire SOS » sur ce ticket",
  noLineBody: "Ce ticket ne contient pas de don. Voici comment fonctionne l'opération 1 dinar.",
  understandOp: "Comprendre l'opération 1 dinar",
  blurTitle: "La photo est difficile à lire",
  blurBody: "Rapprochez-vous, évitez les reflets et gardez tout le ticket dans l'image.",
  retry: "Réessayer",
  notReceiptTitle: "Ce n'est pas un ticket de caisse",
  notReceiptBody: "Prenez en photo le ticket remis à la caisse, en entier.",
  rateTitle: "Trop d'essais à la suite",
  rateBody: "Attendez une minute, puis réessayez.",
  errTitle: "Un souci de notre côté",
  errBody: "Votre ticket n'a pas été compté. Réessayez dans un instant.",
  setupTitle: "La lecture n'est pas encore branchée",
  setupBody: "La clé de lecture manque sur ce serveur. Vous pouvez essayer le ticket d'exemple.",
  bigTitle: "La photo est trop lourde",
  bigBody: "Reprenez la photo d'un peu plus loin, puis réessayez.",

  busTitle: "Le bus de tous les donateurs",
  busSub: "Chaque ticket scanné fait monter le niveau.",
  busOf: "de l'objectif",
  counterDemo: "Compteur et objectif inventés pour ce prototype.",
  unlocked: "débloqué",
  locked: "à venir",
  ms_pen: "Des stylos",
  ms_notebook: "Des cahiers",
  ms_book: "Des livres",
  ms_bus: "Le bus",
  busAlt: "Un bus scolaire qui se remplit",

  classTitle: "Ma classe",
  classSub: "Chaque don pose un objet sur un pupitre.",
  classEmpty: "Votre classe attend son premier objet.",
  classTotal: "Total de vos dons",
  tickets: "tickets",
  onThisPhone: "Gardé sur ce téléphone uniquement. Aucun compte n'est nécessaire.",

  famTitle: "Ma famille",
  famExplain: "Un code partagé par toute la maison. Chacun l'entre après son don et tout s'additionne. Aucun nom n'est demandé.",
  famAsk: "Ajouter ce don à votre famille ?",
  famYes: "Oui, ajouter à la famille",
  famHave: "Vous avez un code famille ?",
  famPlaceholder: "Code à 6 caractères",
  famAdd: "Ajouter",
  famJoin: "Utiliser ce code",
  famCreate: "Créer un code famille",
  famAdded: "Ajouté à la famille",
  famTotal: "Total de la famille",
  famShare: "Partager le code",
  famCopied: "Lien copié",
  famBad: "Ce code n'existe pas. Vérifiez les 6 caractères.",
  famSaved: "Code famille enregistré",
  famCode: "Code famille",
  famLeave: "Retirer le code de ce téléphone",
  famErr: "Le code n'a pas pu être enregistré. Réessayez dans un instant.",

  opTitle: "L'opération 1 dinar",
  opLead: "Un dinar ou plus à la caisse, pour que des enfants restent à l'école.",
  step1t: "Faites vos courses",
  step1b: "Dans tous les magasins partenaires : Magasin Général, Géant, Carrefour et Monoprix.",
  step2t: "Dites oui à la caisse",
  step2b: "Vous ajoutez, si vous le souhaitez, 1 dinar ou plus. Aucun frais ni commission n'est prélevé.",
  step3t: "Le don est sur votre ticket",
  step3b: "Il apparaît sur une ligne à part : « Don volontaire SOS ».",
  step4t: "Scannez-le ici",
  step4b: "Ce prototype vous remercie et vous montre l'élan de tous les donateurs.",
  opProto: "étape ajoutée par ce prototype",
  opWhere: "Où va votre don ?",
  opWhereBody: "Tous les dons de la campagne soutiennent la scolarité de 10 800 enfants et jeunes, et aident ceux qui ont quitté l'école à y retourner.",
  fact60: "enfants risquent de quitter l'école chaque année",
  fact108: "enfants et jeunes soutenus dans leur scolarité",
  fact125: "enfants et jeunes accompagnés par l'association",
  fact28: "familles accompagnées",
  fact13: "gouvernorats",
  opDates: "Campagne du 16 octobre 2026 au 2 janvier 2027, autorisée par la Présidence du Gouvernement.",

  footReal: "Les chiffres marqués « source » viennent de sosve.tn. Tout ce qui porte « démo » est inventé pour ce prototype.",
  footData: "Nous gardons seulement le montant du don et une empreinte anonyme du ticket, pour ne pas le compter deux fois. La photo n'est jamais conservée.",
  footCode: "Code écrit avec l'aide d'une IA (Claude Code). Polices Cairo et Quicksand.",
  footOfficial: "Site officiel :",

  chatOpen: "Une question ?",
  chatTitle: "Demandez à propos de SOS",
  chatHint: "Réponses tirées de sosve.tn. Un assistant automatique peut se tromper.",
  chatPlaceholder: "Écrivez votre question",
  chatSend: "Envoyer",
  chatClose: "Fermer",
  chatQ1: "Où va mon dinar ?",
  chatQ2: "Comment fonctionne l'opération ?",
  chatQ3: "Que fait SOS en Tunisie ?",
  chatErr: "Je n'ai pas pu répondre. Réessayez dans un instant.",
  chatThinking: "Un instant…",
} as const;

export type Key = keyof typeof fr;

const ar: Record<Key, string> = {
  banner: "نموذج تجريبي لهاكاثون — ليس الموقع الرسمي لجمعية قرى الأطفال س و س تونس",
  appName: "وصل الشكر",
  logoAlt: "الشعار الرسمي لجمعية قرى الأطفال س و س تونس",
  navScan: "تصوير",
  navClass: "قسمي",
  navBus: "الحافلة",
  navOp: "دينار",

  homeTitle: "دينارك وصل.",
  homeSub: "صوّر وصل الشراء، ونُريك ماذا يصير تبرّعك.",
  scanBtn: "صوّر الوصل",
  galleryLink: "اختر صورة من الهاتف",
  sampleLink: "جرّب بوصل تجريبي",
  anyAngle: "مائل، مجعّد أو مقلوب: لا مشكلة.",
  miniLine: "Don volontaire SOS",

  readingTitle: "نقرأ وصلك…",
  readingSub: "نبحث عن سطر «Don volontaire SOS».",

  ticketTitle: "وصل الشكر",
  ticketNo: "رقم",
  yourGift: "تبرّعك",
  forExample: "تبرّعك يساوي مثلاً",
  demo: "تجريبي",
  source: "المصدر: sosve.tn",
  and: "و",
  item_pencil: "قلم رصاص",
  item_pen: "قلم",
  item_pencilcase: "مقلمة",
  item_notebook: "كرّاس",
  item_book: "كتاب",
  item_backpack: "محفظة",
  item_bus: "مقعد في الحافلة",
  thanks1: "كل شيء يبدأ بدينار. شكراً من القلب.",
  thanks2: "لفتتك تملأ محفظة. شكراً من القلب.",
  thanks3: "تساعد في تجهيز عودة مدرسية كاملة. ألف شكر.",
  sampleNote: "وصل تجريبي: لا يُضاف إلى الحافلة.",
  gain: "بفضلك",
  seeBus: "شاهد الحافلة تمتلئ",
  scanAnother: "صوّر وصلاً آخر",
  reading1: "وصلت الصورة",
  reading2: "نبحث عن سطر التبرّع",
  reading3: "وصلك قيد التحضير",
  momentLabel: "هديتك والحافلة",
  depositHint: "هديتك تنتظر. أنت من يُصعدها إلى الحافلة.",
  depositBtn: "ضع هديتي في الحافلة",
  aboard: "هديتك على متن الحافلة. شكراً.",
  wordTitle: "اختر كلمة للأطفال",
  word1: "بالتوفيق",
  word2: "عودة مدرسية سعيدة",
  word3: "نفكّر فيكم",
  word4: "أحسنتم",
  wordNote: "تُطبع الكلمة على وصلك. في هذا النموذج لا تُرسَل.",
  wordStamped: "كلمتك مطبوعة على الوصل. تبقى على هذا الهاتف.",
  wordSkip: "متابعة بدون كلمة",
  wordOnTicket: "كلمتك",

  letterTitle: "كلمة صغيرة لك",
  letterHello: "سيدتي، سيدي،",
  letter1: "دينار واحد يبدو صغيراً وحده. لكنه عند الصندوق لا يبقى وحيداً أبداً: ينضمّ إلى دنانير بقية الحرفاء.",
  letter2: "معاً، كما في حافلتنا، تملأ هذه الدنانير مقلمة، ثم محفظة، ثم الحافلة كلّها.",
  letter3: "هذه اللفتات الصغيرة، حين يكرّرها كثير من الناس، هي التي تحمل هذه العملية كلّها. لفتتك لها وزنها حقاً. شكراً من القلب.",
  letterSign: "فريق النموذج التجريبي «وصل الشكر»",
  letterNote: "رسالة كتبها هذا النموذج التجريبي للهاكاثون، وليست من الجمعية.",

  dupTitle: "هذا الوصل تمّ شكره من قبل",
  dupBody: "كل وصل يُحتسب مرة واحدة. شكراً مجدداً على تبرّعك.",
  noLineTitle: "لا يوجد سطر «Don volontaire SOS» في هذا الوصل",
  noLineBody: "هذا الوصل لا يتضمّن تبرّعاً. إليك كيف تعمل عملية الدينار.",
  understandOp: "تعرّف على عملية الدينار",
  blurTitle: "الصورة صعبة القراءة",
  blurBody: "اقترب أكثر، تجنّب الانعكاس، واجعل الوصل كاملاً داخل الصورة.",
  retry: "حاول مجدداً",
  notReceiptTitle: "هذه ليست صورة وصل شراء",
  notReceiptBody: "صوّر الوصل الذي تسلّمته عند الخلاص، كاملاً.",
  rateTitle: "محاولات كثيرة متتالية",
  rateBody: "انتظر دقيقة ثم حاول مجدداً.",
  errTitle: "حدث خلل من جهتنا",
  errBody: "لم يُحتسب وصلك. حاول مجدداً بعد لحظات.",
  setupTitle: "القراءة غير مفعّلة بعد",
  setupBody: "مفتاح القراءة غير موجود على هذا الخادم. يمكنك تجربة الوصل التجريبي.",
  bigTitle: "الصورة ثقيلة جداً",
  bigBody: "أعد التصوير من مسافة أبعد قليلاً ثم حاول مجدداً.",

  busTitle: "حافلة كل المتبرّعين",
  busSub: "كل وصل مصوَّر يرفع المستوى.",
  busOf: "من الهدف",
  counterDemo: "العدّاد والهدف من اختراع هذا النموذج.",
  unlocked: "مفتوح",
  locked: "قريباً",
  ms_pen: "أقلام",
  ms_notebook: "كراريس",
  ms_book: "كتب",
  ms_bus: "الحافلة",
  busAlt: "حافلة مدرسية تمتلئ",

  classTitle: "قسمي",
  classSub: "كل تبرّع يضع أداة على طاولة.",
  classEmpty: "قسمك ينتظر أول أداة.",
  classTotal: "مجموع تبرّعاتك",
  tickets: "وصولات",
  onThisPhone: "محفوظ على هذا الهاتف فقط. لا حاجة إلى حساب.",

  famTitle: "عائلتي",
  famExplain: "رمز واحد لكل أفراد البيت. كل واحد يُدخله بعد تبرّعه فيُجمع الكل. لا نطلب أي اسم.",
  famAsk: "هل تضيف هذا التبرّع إلى عائلتك؟",
  famYes: "نعم، أضفه إلى العائلة",
  famHave: "عندك رمز عائلة؟",
  famPlaceholder: "رمز من 6 حروف",
  famAdd: "أضف",
  famJoin: "استعمل هذا الرمز",
  famCreate: "أنشئ رمز عائلة",
  famAdded: "أُضيف إلى العائلة",
  famTotal: "مجموع العائلة",
  famShare: "شارك الرمز",
  famCopied: "تمّ نسخ الرابط",
  famBad: "هذا الرمز غير موجود. تحقّق من الحروف الستة.",
  famSaved: "تمّ حفظ رمز العائلة",
  famCode: "رمز العائلة",
  famLeave: "احذف الرمز من هذا الهاتف",
  famErr: "تعذّر حفظ الرمز. حاول مجدداً بعد لحظات.",

  opTitle: "عملية الدينار",
  opLead: "دينار أو أكثر عند الخلاص، حتى يبقى الأطفال في المدرسة.",
  step1t: "تسوّق كالعادة",
  step1b: "في كل فروع المساحات الشريكة: المغازة العامة، جيان، كارفور ومونوبري.",
  step2t: "قل نعم عند الخلاص",
  step2b: "تضيف، إن أردت، ديناراً أو أكثر. دون اقتطاع أي معاليم أو عمولات.",
  step3t: "التبرّع مكتوب في وصلك",
  step3b: "يظهر في سطر خاص: «Don volontaire SOS».",
  step4t: "صوّره هنا",
  step4b: "هذا النموذج يشكرك ويُريك ما يجمعه كل المتبرّعين.",
  opProto: "خطوة أضافها هذا النموذج",
  opWhere: "أين يذهب تبرّعك؟",
  opWhereBody: "كامل تبرّعات الحملة تدعم المرافقة المدرسية لفائدة 10,800 طفل وشاب، وتساعد المنقطعين عن الدراسة على العودة إليها.",
  fact60: "طفل يواجهون خطر الانقطاع عن الدراسة سنوياً",
  fact108: "طفل وشاب يستفيدون من المرافقة المدرسية",
  fact125: "طفل وشاب ترعاهم الجمعية",
  fact28: "أسرة تشملها برامج الجمعية",
  fact13: "ولاية",
  opDates: "حملة من 16 أكتوبر 2026 إلى 2 جانفي 2027، بترخيص من رئاسة الحكومة.",

  footReal: "الأرقام التي تحمل «المصدر» مأخوذة من sosve.tn. كل ما يحمل «تجريبي» من اختراع هذا النموذج.",
  footData: "نحتفظ فقط بمبلغ التبرّع وببصمة مجهولة للوصل حتى لا يُحتسب مرتين. الصورة لا تُحفظ أبداً.",
  footCode: "الكود كُتب بمساعدة ذكاء اصطناعي (Claude Code). الخطوط: Cairo و Quicksand.",
  footOfficial: "الموقع الرسمي:",

  chatOpen: "عندك سؤال؟",
  chatTitle: "اسأل عن جمعية س و س",
  chatHint: "الأجوبة مأخوذة من sosve.tn. المساعد الآلي قد يخطئ.",
  chatPlaceholder: "اكتب سؤالك",
  chatSend: "إرسال",
  chatClose: "إغلاق",
  chatQ1: "أين يذهب ديناري؟",
  chatQ2: "كيف تعمل العملية؟",
  chatQ3: "ماذا تفعل س و س في تونس؟",
  chatErr: "تعذّرت الإجابة. حاول مجدداً بعد لحظات.",
  chatThinking: "لحظة…",
};

const dict: Record<Lang, Record<Key, string>> = { fr, ar };

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string; pct: (n: number) => string };
const LangCtx = createContext<Ctx | null>(null);
const K_LANG = "tdm:lang";

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("fr");

  useEffect(() => {
    let next: Lang = "fr";
    try {
      const saved = window.localStorage.getItem(K_LANG);
      if (saved === "fr" || saved === "ar") next = saved;
      else if ((navigator.language || "").toLowerCase().startsWith("ar")) next = "ar";
    } catch {}
    setLangState(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(K_LANG, l);
    } catch {}
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      lang,
      setLang,
      t: (k) => dict[lang][k],
      pct: (n) => (lang === "fr" ? `${n.toFixed(2).replace(".", ",")} %` : `${n.toFixed(2)}%`),
    }),
    [lang, setLang],
  );

  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
}

export function useT(): Ctx {
  const ctx = useContext(LangCtx);
  if (!ctx) throw new Error("useT must be used inside LangProvider");
  return ctx;
}
