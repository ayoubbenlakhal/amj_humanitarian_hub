import React, { useState } from "react";
import { cityName } from "./places.mjs";
export default function AtlasMap({ cities, current, choose, ar }) {
  const [zoom, toggle] = useState(false);
  const enlarged = zoom;
  const center = current?.point;
  const left = Math.min(256, Math.max(0, (center?.x ?? 350) - 134)),
    top = Math.min(236, Math.max(0, (center?.y ?? 130) - 125));
  const visible = (c) =>
    c.point &&
    (!zoom ||
      (c.point.x >= left &&
        c.point.x <= left + 268 &&
        c.point.y >= top &&
        c.point.y <= top + 250));
  return (
    <div className="xmap">
      <svg
        viewBox={enlarged ? [left, top, 268, 250].join(" ") : "0 0 524 486"}
        aria-label={ar ? "خريطة تفاعلية للمغرب" : "Carte interactive du Maroc"}
        dir="ltr"
      >
        <defs>
          <pattern
            id="xgrain"
            patternUnits="userSpaceOnUse"
            width="11"
            height="11"
          >
            <circle cx="5" cy="5" r="1.15" fill="#f4d4bb" opacity=".38" />
          </pattern>
          <linearGradient id="xland" x1="0" y1="0" x2=".8" y2="1">
            <stop stopColor="#fcf0d6" />
            <stop offset="1" stopColor="#dca580" />
          </linearGradient>
          <path
            id="xshape"
            d="M343 37L349 29L355 36L360 35L362 45Q376 56 391 52L406 56L426 50L432 58L445 60L459 57L468 72L464 83L469 96L464 111L475 127L483 134L467 140L446 141L438 154L410 151L396 167L371 179L364 196L345 200L326 215L318 228L288 239L275 251L268 279L271 289L269 307L269 332L228 332L228 386L212 394L210 432L220 437L220 465L44 465L49 451L57 440L66 419L76 409L85 393L96 381L107 354L116 334L135 317L144 296L158 283L179 276L200 264L217 247L237 230L247 213L244 198L238 183L242 166L240 157L249 142L254 124L272 111L280 106L289 96L305 88L319 79L330 67L339 54Z"
          />
        </defs>
        <g fill="none" stroke="#ffebd2" opacity=".13">
          {Array.from({ length: 14 }, (_, i) => (
            <ellipse
              key={i}
              cx="80"
              cy="52"
              rx={52 + i * 20}
              ry={40 + i * 19}
              transform="rotate(-24 80 52)"
            />
          ))}
        </g>
        <use
          href="#xshape"
          fill="url(#xland)"
          stroke="#fff0db"
          strokeWidth="2"
        />
        <use
          href="#xshape"
          fill="url(#xgrain)"
          style={{ filter: "brightness(.65)" }}
        />
        <path
          stroke="#7f453e"
          opacity=".55"
          strokeDasharray="4 5"
          d="M158 283H269"
        />
        {!enlarged && (
          <text
            x="50"
            y="181"
            fill="#ffdcc9"
            fontSize="12"
            letterSpacing={ar ? 0 : 3}
          >
            {ar ? "المحيط الأطلسي" : "ATLANTIQUE"}
          </text>
        )}
        {cities
          .filter((c) => visible(c) && c !== current)
          .concat(center ? [current] : [])
          .map((c) => {
            const { x, y } = c.point,
              active = c === current,
              name = cityName(c.name, ar);
            return (
              <g
                key={c.key}
                transform={"translate(" + x + " " + y + ")"}
                tabIndex="0"
                role="button"
                aria-pressed={active}
                aria-label={name}
                onClick={() => choose(c.key)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    choose(c.key);
                  }
                }}
              >
                <title>{name}</title>
                {active && (
                  <circle
                    className="xpulse"
                    r="11"
                    fill="none"
                    stroke="#86182d"
                    strokeWidth="2"
                  />
                )}
                <circle
                  r={active ? 8 : 5.5}
                  fill={active ? "#a3132c" : "#41131e"}
                  stroke="white"
                  strokeWidth="2"
                />
                <circle r="10" fill="transparent" />
              </g>
            );
          })}
      </svg>
      <button
        className="xzoom"
        aria-pressed={enlarged}
        onClick={() => {
          toggle(!enlarged);
        }}
      >
        {enlarged
          ? ar
            ? "الخريطة كاملة"
            : "Vue complète"
          : ar
            ? "تكبير"
            : "Agrandir"}
      </button>
      {center && (
        <b className="xpin" key={current.key}>
          {cityName(current.name, ar)}
        </b>
      )}
      <small>{ar ? "خريطة تقريبية" : "Carte indicative"}</small>
    </div>
  );
}
