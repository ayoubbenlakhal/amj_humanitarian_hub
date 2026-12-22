import React, { useRef, useState } from "react";
import { Play, Maximize2, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLanguage } from "./Language";
import media from "./media";
function Preview({ item, title, ar, open = false }) {
  const [failed, fail] = useState(false);
  if (failed)
    return <strong>{ar ? "الوسائط غير متوفرة" : "Média indisponible"}</strong>;
  if (!item.video)
    return (
      <img
        loading="lazy"
        src={item.src}
        alt={title}
        onError={() => fail(true)}
      />
    );
  if (!open)
    return (
      <div className="xposter">
        <span>AMJ</span>
        <Play fill="currentColor" size={40} />
      </div>
    );
  return (
    <video
      src={item.src}
      aria-label={title}
      playsInline
      controls
      autoPlay
      onError={() => fail(true)}
    />
  );
}
export default function Gallery() {
  const { ar } = useLanguage();
  const [filter, set] = useState(0),
    [index, view] = useState(null);
  const dialog = useRef(null);
  const items = media.filter(
    (m) => filter === 0 || Boolean(m.video) === (filter === 2),
  );
  const item = items[index];
  const title = (m) => (ar ? m.ar : m.fr);
  const move = (d) => view((index + d + items.length) % items.length);
  const label = (m) =>
    title(m) + (m.sample ? (ar ? " · صورة توضيحية" : " · Illustration") : "");
  return (
    <section className="xpublic xgallery">
      <div className="xheading">
        <div>
          <small>AMJ &nbsp; / &nbsp; {ar ? "الوسائط" : "MÉDIATHÈQUE"}</small>
          <h2>{ar ? "صور وفيديوهات" : "Photos et vidéos"}</h2>
        </div>
        <div className="xtabs">
          {(ar
            ? ["الكل", "الصور", "الفيديوهات"]
            : ["Tout", "Photos", "Vidéos"]
          ).map((s, i) => (
            <button key={i} aria-pressed={filter === i} onClick={() => set(i)}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="xtiles">
        {items.map((m, i) => (
          <button
            key={m.src}
            onClick={() => {
              view(i);
              dialog.current.showModal();
            }}
          >
            <Preview item={m} ar={ar} title={title(m)} />
            <span>
              {label(m)}
              {m.video ? <Play size={17} /> : <Maximize2 size={17} />}
            </span>
          </button>
        ))}
      </div>
      {!items.length && (
        <p>{ar ? "لا توجد وسائط." : "Aucun média disponible."}</p>
      )}
      <dialog
        ref={dialog}
        aria-label={ar ? "معرض الصور" : "Visionneuse"}
        onClose={() => view(null)}
        onKeyDown={(e) => {
          if (e.target.tagName === "VIDEO") return;
          if (e.key === "ArrowRight") move(ar ? -1 : 1);
          if (e.key === "ArrowLeft") move(ar ? 1 : -1);
        }}
      >
        <div className="xbetween">
          <b>{item && label(item)}</b>
          <button
            aria-label={ar ? "إغلاق" : "Fermer"}
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        </div>
        {item && (
          <Preview
            key={item.src}
            open
            item={item}
            title={title(item)}
            ar={ar}
          />
        )}
        {items.length > 1 && (
          <div className="xcontrols">
            <button
              aria-label={ar ? "السابق" : "Média précédent"}
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </button>
            <bdi dir="ltr">
              {index + 1} / {items.length}
            </bdi>
            <button
              aria-label={ar ? "التالي" : "Média suivant"}
              onClick={() => move(1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </dialog>
    </section>
  );
}
