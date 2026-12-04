import { useRef } from "react";

// After an iframe swipe, mobile Chrome can deliver a complete tap without a click.
// Accept only a short, stationary release inside the same enabled score button.
export default function PostScore({
  score,
  disabled,
  submit,
  children,
}: {
  score: number;
  disabled: boolean;
  submit: () => void;
  children: React.ReactNode;
}) {
  const touch = useRef<{
    id: number;
    x: number;
    y: number;
    time: number;
    score: number;
  } | null>(null);
  const handled = useRef(0);
  return (
    <button
      disabled={disabled}
      onPointerDown={(e) => {
        touch.current =
          e.pointerType === "touch" && e.isPrimary && !disabled
            ? {
                id: e.pointerId,
                x: e.clientX,
                y: e.clientY,
                time: e.timeStamp,
                score,
              }
            : null;
      }}
      onPointerMove={(e) => {
        const t = touch.current;
        if (t && Math.hypot(e.clientX - t.x, e.clientY - t.y) > 10)
          touch.current = null;
      }}
      onPointerCancel={() => {
        touch.current = null;
      }}
      onPointerUp={(e) => {
        const t = touch.current;
        touch.current = null;
        if (
          !t ||
          t.id !== e.pointerId ||
          !e.isPrimary ||
          e.pointerType !== "touch" ||
          disabled ||
          score !== t.score ||
          e.timeStamp - t.time > 650 ||
          Math.hypot(e.clientX - t.x, e.clientY - t.y) > 10
        )
          return;
        if (
          !e.currentTarget.contains(
            document.elementFromPoint(e.clientX, e.clientY),
          )
        )
          return;
        handled.current = Date.now();
        submit();
      }}
      onClick={(e) => {
        if (!disabled && (!e.detail || Date.now() - handled.current > 800))
          submit();
      }}
    >
      {children}
    </button>
  );
}
