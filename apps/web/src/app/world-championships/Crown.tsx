import { useId } from "react";
export default function Crown({ place = 1 }: { place?: number }) {
  const id = "world" + useId().replace(/[^a-z0-9]/gi, ""),
    color = ["", "#ffd364", "#d7eaff", "#ef9962"][place] || "#6cead6",
    metal = "url(#" + id + ")";
  return (
    <svg
      className="worldCrown"
      aria-hidden="true"
      viewBox="0 0 400 320"
      fill="none"
    >
      <defs>
        <linearGradient id={id}>
          <stop stopColor={color} stopOpacity=".52" />
          <stop offset=".23" stopColor={color} />
          <stop offset=".4" stopColor="#fffde7" />
          <stop offset=".66" stopColor={color} />
          <stop offset=".85" stopColor={color} stopOpacity=".62" />
          <stop offset="1" stopColor={color} />
        </linearGradient>
        <radialGradient id={id + "sea"} cx=".32" cy=".2" r=".84">
          <stop stopColor="#2ec8b1" />
          <stop offset=".58" stopColor="#006b73" />
          <stop offset="1" stopColor="#032235" />
        </radialGradient>
      </defs>
      <g stroke="#64f9d1" opacity=".55">
        <circle cx="200" cy="148" r="130" strokeDasharray="2 8" />
        <ellipse
          cx="200"
          cy="148"
          rx="181"
          ry="62"
          transform="rotate(-22 200 148)"
        />
      </g>
      <circle
        cx="200"
        cy="144"
        r="75"
        fill={"url(#" + id + "sea)"}
        stroke={metal}
        strokeWidth="4"
      />
      <g stroke="#acffe4" opacity=".5" strokeWidth="1.7">
        <ellipse cx="200" cy="144" rx="40" ry="74" />
        <path d="M200 70v147M126 144h148M136 105q64 20 128 0M136 182q64-20 128 0" />
      </g>
      <g fill={metal}>
        <path d="M154 39l25 14 21-39 21 39 25-14-12 34h-68z" />
        <circle cx="200" cy="12" r="5" />
        <path d="M109 144q27 65 91 65t91-65q-8 68-74 89l-4 25 37 15H150l37-15-4-25q-66-21-74-89Z" />
        <rect x="137" y="276" width="126" height="22" rx="6" />
        <path d="M200 97l11 30 32 1-25 20 9 31-27-18-27 18 9-31-25-20 32-1z" />
        {[1, -1].map((n) => (
          <g key={n} transform={n === 1 ? "" : "translate(400 0) scale(-1 1)"}>
            <path d="M148 248Q69 219 67 125" stroke={color} strokeWidth="3" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path
                key={i}
                transform={"rotate(" + -i * 12 + " 197 130)"}
                d="M69 153q-28-13-26-38 21 9 26 38m1 1q15-8 20-36-22 10-20 36"
              />
            ))}
            <path d="M92 55l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" />
          </g>
        ))}
      </g>
      <g className="worldOrbit">
        <circle cx="326" cy="148" r="6" fill="#fff9ad" />
        <circle cx="74" cy="148" r="4" fill="#5dffdd" />
      </g>
    </svg>
  );
}
