import type { ReactNode } from "react";

export function Section({
  children,
  className = "",
  tone = "ivory",
  id,
}: {
  children: ReactNode;
  className?: string;
  tone?: "ivory" | "soft" | "forest" | "white";
  id?: string;
}) {
  const tones = {
    ivory: "bg-ivory text-deep",
    soft: "bg-neutral-soft text-deep",
    white: "bg-white text-deep",
    forest: "bg-forest text-ivory",
  };
  return (
    <section id={id} className={`${tones[tone]} ${className}`}>
      {children}
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lede,
  align = "left",
  tone = "dark",
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
}) {
  return (
    <div className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
      <h2
        className={`h-section ${tone === "light" ? "text-ivory" : "text-forest"} ${
          align === "center" ? "rule-gold [&::after]:mx-auto" : "rule-gold"
        }`}
      >
        {title}
      </h2>
      {lede ? (
        <p
          className={`lede mt-5 ${tone === "light" ? "text-ivory/80" : "text-deep/75"}`}
        >
          {lede}
        </p>
      ) : null}
    </div>
  );
}

/** Organic curved transition between sections, as in the approved design. */
export function Curve({
  from = "var(--color-ivory)",
  flip = false,
  className = "",
}: {
  from?: string;
  flip?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative -mt-px w-full ${className}`}
      style={{ transform: flip ? "scaleY(-1)" : undefined }}
    >
      <svg
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        className="block h-[clamp(22px,2.6vw,40px)] w-full"
      >
        <path
          d="M0,40 C240,86 420,2 720,26 C1010,49 1200,88 1440,34 L1440,90 L0,90 Z"
          fill="#0b3018"
          fillOpacity="0.9"
        />
        <path
          d="M0,52 C240,96 420,12 720,36 C1010,59 1200,96 1440,46 L1440,90 L0,90 Z"
          fill="#dda520"
        />
        <path
          d="M0,60 C240,104 420,20 720,44 C1010,67 1200,104 1440,54 L1440,90 L0,90 Z"
          fill={from}
        />
      </svg>
    </div>
  );
}
