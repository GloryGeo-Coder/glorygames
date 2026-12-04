import { useId } from "react";
import { medals, type Game } from "./awards";
export default function Trophy({ game }: { game?: Game }) {
  const id = "cup" + useId().replace(/[^a-z0-9]/gi, "");
  const [, accent, symbol] = game ? medals[game] : ["", "#32edc0", "★"];
  const gold = "url(#" + id + ")";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 240 220"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id}>
          <stop stopColor="#a75513" />
          <stop offset=".2" stopColor="#ffca42" />
          <stop offset=".37" stopColor="#fffbd1" />
          <stop offset=".57" stopColor="#ffc44b" />
          <stop offset=".8" stopColor="#bc6518" />
          <stop offset="1" stopColor="#fff48e" />
        </linearGradient>
      </defs>
      <circle
        cx="120"
        cy="103"
        r="89"
        stroke={accent}
        strokeOpacity=".38"
        strokeDasharray="1 5"
        strokeWidth="4"
      />
      <circle
        cx="120"
        cy="103"
        r="78"
        fill={accent}
        fillOpacity=".08"
        stroke={accent}
        strokeOpacity=".38"
      />
      {[1, -1].map((s) => (
        <g key={s} transform={s === 1 ? "" : "translate(240) scale(-1 1)"}>
          <path d="M76 61H42Q41 117 93 119" stroke={gold} strokeWidth="10" />
          <path d="M86 185Q39 173 21 121" stroke="#dba745" strokeWidth="2" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              transform={"rotate(" + -i * 14 + " 111 96)"}
              d="M29 140Q9 138 5 116Q24 120 29 140M31 142Q46 134 39 116Q28 125 31 142"
              fill={i % 2 ? "#ffcf63" : "#da9c34"}
            />
          ))}
          <path d="M44 26l3 10 9 3-9 3-3 10-3-10-9-3 9-3z" fill="#fff5ae" />
        </g>
      ))}
      <path
        d="M70 45H170Q169 116 138 131L119 143 101 131Q71 115 70 45M111 133H129L133 163 151 175H89L107 163Z"
        fill={gold}
      />
      <rect
        x="64"
        y="39"
        width="112"
        height="11"
        rx="5"
        fill={gold}
        stroke="#ffe895"
      />
      <path
        d="M86 55h68l-9 51-25 21-25-21z"
        fill="#073239"
        stroke={accent}
        strokeWidth="3"
      />
      <text
        x="120"
        y="99"
        textAnchor="middle"
        fontFamily="Arial,sans-serif"
        fontWeight="900"
        fontSize="40"
        fill={accent}
      >
        {symbol}
      </text>
      <rect
        x="79"
        y="174"
        width="82"
        height="28"
        rx="6"
        fill="#082931"
        stroke={gold}
        strokeWidth="4"
      />
      <rect x="95" y="182" width="50" height="11" rx="2" fill={gold} />
    </svg>
  );
}
