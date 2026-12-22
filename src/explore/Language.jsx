import React, {
  useState,
  useContext,
  useLayoutEffect,
  createContext,
} from "react";
import { useLocation } from "react-router-dom";
const Language = createContext({ ar: false });
export const useLanguage = () => useContext(Language);
const publicPaths = [
  "/",
  "/homepage",
  "/explorer",
  "/projects-gallery",
  "/evenements",
  "/community-stories",
  "/about-mission-universe",
  "/contact-connect",
];
export function Languages({ children }) {
  const [arabic, set] = useState(() => {
    try {
      return localStorage.getItem("amj.lang") === "ar";
    } catch {
      return false;
    }
  });
  const path = useLocation().pathname.toLowerCase().replace(/\/+$/, "") || "/";
  const ar = arabic && publicPaths.includes(path);
  useLayoutEffect(() => {
    document.documentElement.lang = ar ? "ar" : "fr";
    document.documentElement.dir = ar ? "rtl" : "ltr";
    document.title = ar
      ? "AMJ | جمعية طموح الشباب"
      : "AMJ Maroc | Association Ambition Jeunes";
  }, [ar]);
  function toggle() {
    set(!arabic);
    try {
      localStorage.setItem("amj.lang", arabic ? "fr" : "ar");
    } catch {}
  }
  return (
    <Language.Provider value={{ ar, toggle }}>{children}</Language.Provider>
  );
}
export const arabicLabels = {
  Accueil: "الرئيسية",
  Mission: "مهمتنا",
  Projets: "المشاريع",
  Explorer: "استكشف",
  Événements: "الفعاليات",
  Communauté: "المجتمع",
  Contact: "اتصل بنا",
  "En cours": "قيد التنفيذ",
  Planifié: "مبرمج",
  Terminé: "مكتمل",
  Éducation: "التعليم",
  Santé: "الصحة",
  Environnement: "البيئة",
  Solidarité: "التضامن",
  Culture: "الثقافة",
};
const examples = {
  "Cartables solidaires": [
    "محافظ مدرسية للتضامن",
    "إعداد اللوازم المدرسية وتوزيعها على الأسر.",
  ],
  "Caravane santé": [
    "قافلة صحية",
    "تنظيم استشارات طبية محلية بالتعاون مع مهنيي الصحة.",
  ],
  "Hiver solidaire": ["دفء الشتاء", "جمع الملابس الدافئة والأغطية."],
  "Littoral propre": ["ساحل نظيف", "تنظيف الشاطئ وتوعية الزوار بفرز النفايات."],
  "Lecture de quartier": [
    "القراءة في الحي",
    "تنظيم ورشات للقراءة وإنشاء مكتبة صغيرة.",
  ],
  "Paniers solidaires": ["قُفف التضامن", "إعداد قفف غذائية مع جمعيات الأحياء."],
};
export function copy(p, ar) {
  const item =
    ar && p.demo && Object.hasOwn(examples, p.title) && examples[p.title];
  return item || [p.title, p.description];
}
