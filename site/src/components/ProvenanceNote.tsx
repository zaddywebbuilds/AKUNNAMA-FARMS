/**
 * States plainly where the animals on this website come from, and that some
 * have already been sold. It appears on every page, so nobody assumes a
 * photograph means that exact animal is still standing in the pen.
 */
export function ProvenanceNote({
  tone = "light",
  className = "",
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <p
      className={`flex items-start gap-3 rounded-card border-2 px-5 py-4 font-display text-[0.95rem] font-bold leading-snug md:text-[1.05rem] ${
        dark
          ? "border-gold/50 bg-ivory/5 text-ivory"
          : "border-gold/60 bg-card text-forest"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold text-deep"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none">
          <path
            d="m5 12.5 4.5 4.5L19 7.5"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>
        Every animal on this website is from our own farm. Some are available
        now, others have already been sold.{" "}
        <span className={dark ? "text-gold" : "text-gold-deep"}>
          Message us for what is available today.
        </span>
      </span>
    </p>
  );
}
