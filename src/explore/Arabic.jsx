import React, { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { useProjects } from "../maroc/store";
import { useLanguage, copy, arabicLabels } from "./Language";
import { cityName } from "./places.mjs";
import Header from "../components/ui/Header";
import { Explorer } from "./Explore";
import Gallery from "./Gallery";
import { localNow, readEvents, sortEvents } from "../events/model.mjs";

function Contact() {
  const [params] = useSearchParams();
  const [category, choose] = useState(params.get("type") || "volunteer");
  function send(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const email =
      category === "volunteer" ? "benevoles@amjhub.org" : "contact@amjhub.org";
    window.location.href =
      "mailto:" +
      email +
      "?subject=" +
      encodeURIComponent(d.subject) +
      "&body=" +
      encodeURIComponent([d.name, d.email, d.message].join("\n"));
  }
  return (
    <form className="xcontact" onSubmit={send}>
      <h1>تواصل معنا</h1>
      <p>
        للتطوع، حدّد مدينتك والأوقات المناسبة لك والمهارات التي ترغب في مشاركتها.
      </p>
      <label>
        نوع الطلب
        <select value={category} onChange={(e) => choose(e.target.value)}>
          <option value="volunteer">التطوع</option>
          <option value="donation">دعم مشروع</option>
          <option value="project">اقتراح مشروع</option>
          <option value="other">طلب آخر</option>
        </select>
      </label>
      <label>
        الاسم الكامل
        <input name="name" autoComplete="name" required />
      </label>
      <label>
        البريد الإلكتروني
        <input
          type="email"
          dir="ltr"
          name="email"
          autoComplete="email"
          required
        />
      </label>
      <label>
        الموضوع
        <input
          name="subject"
          defaultValue={params.get("subject") || ""}
          required
        />
      </label>
      <label>
        الرسالة
        <textarea name="message" required rows="4" />
      </label>
      <button>فتح تطبيق البريد لإرسال الرسالة</button>
    </form>
  );
}
function Events() {
  const [params] = useSearchParams();
  const events = readEvents();
  const selected = params.get("id");
  const [past, set] = useState(
    () =>
      events?.some((e) => e.id === selected && e.when < localNow()) || false,
  );
  const [city, filter] = useState("");
  const items = sortEvents(events || [])
    .filter((e) => e.when < localNow() === past && (!city || e.city === city))
    .sort((a, b) => Number(b.id === selected) - Number(a.id === selected));
  return (
    <>
      <h1>فعالياتنا</h1>
      <p>توقيت المغرب · الفعاليات المحفوظة على هذا الجهاز</p>
      <div className="xtabs">
        <button aria-pressed={!past} onClick={() => set(false)}>
          القادمة
        </button>
        <button aria-pressed={past} onClick={() => set(true)}>
          السابقة
        </button>
        <select
          aria-label="المدينة"
          value={city}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">كل المدن</option>
          {[...new Set(events?.map((e) => e.city))].map((c) => (
            <option key={c} value={c}>
              {cityName(c, true)}
            </option>
          ))}
        </select>
      </div>
      {!items.length && (
        <p>
          {events
            ? "لا توجد فعاليات لهذا الاختيار."
            : "تعذر فتح جدول الفعاليات."}
        </p>
      )}
      {items.map((e) => (
        <article key={e.id}>
          <bdi>{e.when.replace("T", " ")}</bdi> · {cityName(e.city, true)} ·{" "}
          {e.place}
          <h3 dir="auto">{e.title}</h3>
          {!past &&
            (e.guests.length >= e.limit ? (
              "اكتمل العدد"
            ) : (
              <Link
                to={
                  "/contact-connect?type=volunteer&subject=" +
                  encodeURIComponent(e.title)
                }
              >
                أريد المشاركة
              </Link>
            ))}
        </article>
      ))}
    </>
  );
}
function Projects() {
  const { list } = useProjects();
  const [params] = useSearchParams();
  const p = list.find((item) => item.id === params.get("project"));
  return (
    <>
      {p && (
        <article>
          <small>
            {cityName(p.city, true)} · {arabicLabels[p.field]} ·{" "}
            {arabicLabels[p.status]} {p.demo && " · مثال"}
          </small>
          <h1 dir="auto">{copy(p, true)[0]}</h1>
          <p dir="auto">{copy(p, true)[1]}</p>
          <p>
            المستفيدون {p.people} · ساعات التطوع {p.hours}
          </p>
          <p>
            المبلغ المحصّل {p.raised} من أصل {p.goal} درهم
          </p>
          <Link
            to={
              "/contact-connect?type=volunteer&subject=" +
              encodeURIComponent(p.title)
            }
          >
            انضم إلى الفريق
          </Link>
        </article>
      )}
      <Explorer projects />
      <Link to="/contact-connect?type=project">اقترح مشروعاً في مدينتك</Link>
    </>
  );
}
export function Localized({ children }) {
  const { ar } = useLanguage();
  const path = useLocation().pathname.toLowerCase().replace(/\/+$/, "");
  if (!ar) return children;
  const pages = {
    "/contact-connect": <Contact />,
    "/projects-gallery": <Projects />,
    "/evenements": <Events />,
    "/about-mission-universe": (
      <>
        <h1>مهمتنا في المغرب</h1>
        <p>
          تجمع جمعية طموح الشباب متطوعين من مختلف المدن المغربية لدعم التعليم
          والصحة والتضامن وحماية البيئة. يمكنك الانضمام إلى فريق قريب منك أو
          اقتراح مبادرة في حيّك.
        </p>
        <Link to="/contact-connect?type=volunteer">سجّل اهتمامك بالتطوع</Link>
        <Explorer />
      </>
    ),
    "/community-stories": (
      <>
        <h1>مجتمعنا</h1>
        <p>شاركنا تجربتك في التطوع أو اقترح نشاطاً لفريق مدينتك.</p>
        <Link to="/contact-connect?type=other">شارك قصتك</Link>
        <Gallery />
      </>
    ),
  };
  if (!pages[path]) return children;
  return (
    <>
      <Header />
      <main className="xpage">
        <div className="xpublic xar">{pages[path]}</div>
      </main>
    </>
  );
}
