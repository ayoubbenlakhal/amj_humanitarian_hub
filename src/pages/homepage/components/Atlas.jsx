import React from "react";

function Tower({ x, y, w, h }) {
  return (
    <g
      transform={
        "translate(" + x + " " + y + ") scale(" + w / 100 + " " + h / 180 + ")"
      }
    >
      <path fill="#a04832" d="M0 0L77 8L83 180H-6Z" />
      <path fill="#bb6663" d="M77 8L100 0L107 180H83Z" />
      <path
        fill="#863528"
        d="M0 0V-12L8-11V-2L18-1V-9L26-8V0L35 1V-7L43-6V2L52 3V-5L60-4V4L69 5V-3L77-2V13L0 6Z"
      />
      <path
        d="M1 16L76 23M1 47L78 54M1 51L78 58"
        stroke="#ffb378"
        strokeWidth="2"
        fill="none"
      />
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          transform={"translate(" + (i * 14 + 4) + " " + (22 + i * 1.4) + ")"}
          d="M0 10L6 0L12 10L6 20Z"
          fill="none"
          stroke="#ef9d67"
          strokeWidth="2.5"
        />
      ))}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          transform={"translate(" + (i * 22 + 12) + " " + (70 + i * 2) + ")"}
          d="M0 0H6V14H0ZM0 39H6V53H0Z"
          fill="#502c26"
        />
      ))}
      <path
        d="M86 20L96 16M86 26L96 22M89 75V87M90 115V127"
        fill="none"
        stroke="#99452e"
        strokeWidth="4"
      />
    </g>
  );
}
function Palm({ x, y, s }) {
  return (
    <g
      transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
      fill="#45242b"
    >
      <path d="M-4 2Q-5 100-28 170L-10 170Q4 100 4 0Z" />
      {[-115, -85, -55, -25, 3, 35, 62, 92, 120].map((a, i) => (
        <path
          key={a}
          transform={"rotate(" + a + ") scale(" + (i % 2 ? 0.83 : 1) + ")"}
          d="M0 4Q-22-62 30-89Q7-66 10-30L5-41L9-21L4-26Z"
        />
      ))}
    </g>
  );
}
export default function Atlas() {
  return (
    <svg
      className="atlas-art"
      viewBox="0 0 640 580"
      role="img"
      aria-label="Illustration de l’Atlas, kasbah et palmeraie au coucher du soleil"
    >
      <defs>
        <clipPath id="amj-arch">
          <path d="M56 538V280A264 264 0 0 1 584 280V538Q584 550 572 550H68Q56 550 56 538Z" />
        </clipPath>
        <linearGradient id="amj-sky" x2="0" y2="1">
          <stop stopColor="#f6e8db" />
          <stop offset=".72" stopColor="#e4a290" />
        </linearGradient>
        <filter id="amj-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".63"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <path
        d="M42 528V280A278 278 0 0 1 598 280V528"
        fill="none"
        stroke="#bc8354"
        strokeWidth="1.3"
      />
      <g clipPath="url(#amj-arch)">
        <path fill="url(#amj-sky)" d="M0 0H640V560H0Z" />
        <circle cx="373" cy="185" r="87" fill="#fff4cd" />
        <g className="atlas-cloud" fill="#fff4d8" opacity=".76">
          <path d="M20 142H270Q258 135 226 136Q211 121 194 129Q165 101 133 129Q110 124 96 136Z" />
          <path d="M427 179H621L612 137Q565 136 543 158Q520 151 506 166Q477 161 461 173Z" />
        </g>
        <path
          fill="#bc7563"
          d="M0 299L102 200L164 238L191 229L213 246L295 166L326 200L345 194L393 238L462 201L541 260L640 221V560H0Z"
        />
        <path
          fill="#68454b"
          d="M295 166L326 200L345 194L395 239L434 259L322 267L290 228L301 224L285 213L304 210Z M102 200L164 238L191 229L237 275L148 249Z"
        />
        <path
          fill="#ffdfb4"
          d="M229 230L295 166L326 200L345 194L365 214L343 205L340 216L314 198L311 212L292 191L269 217L274 202Z"
        />
        <path
          fill="#cf8d80"
          d="M0 220L105 267L167 249L274 287L405 249L445 264L542 208L640 242V560H0Z"
        />
        <path
          fill="#994734"
          d="M0 291L158 276L198 300L301 314L418 278L561 257L640 224V540H0Z"
        />
        <path
          fill="#d39682"
          d="M0 362L121 319L309 353L454 315L640 303V560H0Z"
        />
        {Array.from({ length: 17 }, (_, i) => (
          <g
            key={i}
            transform={
              "translate(" +
              (44 + 32 * i) +
              " " +
              (356 + Math.sin(i * 2) * 12) +
              ")"
            }
          >
            <rect
              width="52"
              height="74"
              fill={["#c0766a", "#aa5236", "#efaa6c"][i % 3]}
            />
            <path d="M4 10H11V20H4ZM18 10H25V20H18Z" fill="#6a3c31" />
          </g>
        ))}
        <Tower x={259} y={270} w={73} h={147} />
        <Tower x={343} y={258} w={79} h={163} />
        <path fill="#ac4a42" d="M200 322L423 335V463H200Z" />
        <Tower x={175} y={307} w={83} h={151} />
        <Tower x={377} y={315} w={78} h={155} />
        <path d="M279 443V394Q304 345 329 394V443Z" fill="#493431" />
        <path fill="#ce8772" d="M0 442Q245 396 325 426T640 404V560H0Z" />
        <path
          fill="#ffe0a0"
          d="M304 418Q326 433 261 453T371 495T291 560H442Q485 490 332 473T304 437L311 418Z"
        />
        <path
          fill="#856164"
          d="M0 394Q97 361 122 403Q180 391 194 425L269 449Q98 453 0 492ZM640 368Q583 343 544 404Q505 387 462 429L355 460L640 470Z"
        />
        <Palm x={112} y={324} s={0.77} />
        <Palm x={176} y={380} s={0.46} />
        <Palm x={544} y={277} s={1.25} />
        <Palm x={475} y={367} s={0.65} />
        <path
          fill="#4c151a"
          d="M0 422Q44 388 116 450Q174 423 224 493L351 550H0ZM640 382Q583 404 552 450Q458 423 430 499L365 550H640Z"
        />
        <path
          fill="#7e3232"
          d="M0 450L129 533L95 464L188 546L168 489L310 550H0ZM640 432L563 516L564 467L499 535L508 483L412 550H640Z"
        />
        <rect
          width="640"
          height="558"
          filter="url(#amj-grain)"
          opacity=".21"
          style={{ mixBlendMode: "multiply" }}
        />
        <g
          className="atlas-birds"
          fill="none"
          stroke="#483a32"
          strokeWidth="3.4"
          strokeLinecap="round"
        >
          <path d="M228 91Q243 90 250 101Q253 90 265 87M274 112Q284 111 289 118Q294 110 302 109M258 65Q266 64 271 71Q274 64 281 63" />
        </g>
      </g>
      <g transform="translate(559 452)">
        <circle r="68" fill="#fffcf4" />
        <circle r="61" fill="#661917" />
        <g fill="none" stroke="#ffe7de" strokeWidth="2.3">
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + i * 45 + ")"}
              d="M0-49L15-22L0 0L-15-22Z"
            />
          ))}
        </g>
        <circle r="9" fill="#ffe7de" />
      </g>
    </svg>
  );
}
