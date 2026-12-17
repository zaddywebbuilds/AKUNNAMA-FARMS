import { contact } from "@/config/site";

function Icon({ id }: { id: string }) {
  if (id === "facebook") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[1.15em] w-[1.15em]">
        <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.91h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
      </svg>
    );
  }
  if (id === "instagram") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-[1.15em] w-[1.15em]">
        <rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5.2" stroke="currentColor" strokeWidth="1.9" />
        <circle cx="12" cy="12" r="4.1" stroke="currentColor" strokeWidth="1.9" />
        <circle cx="17.2" cy="6.8" r="1.25" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-[1.15em] w-[1.15em]">
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-1.8-2.47v-3.14a5.69 5.69 0 1 0 4.89 5.63V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.24-1.48Z" />
    </svg>
  );
}

/** Links to the farm's social profiles, as supplied by the owner. */
export function SocialLinks({
  tone = "light",
  showHandles = false,
  className = "",
}: {
  tone?: "light" | "dark";
  showHandles?: boolean;
  className?: string;
}) {
  if (contact.social.length === 0) return null;

  return (
    <ul className={`flex flex-wrap items-center gap-3 ${className}`}>
      {contact.social.map((s) => (
        <li key={s.id}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer me"
            aria-label={`Akunnama Farms on ${s.label}`}
            className={`inline-flex min-h-11 items-center gap-2.5 rounded-full border px-4 py-2.5 font-display text-[0.88rem] font-bold transition-colors ${
              tone === "light"
                ? "border-ivory/25 text-ivory hover:border-gold hover:text-gold"
                : "border-forest/20 text-forest hover:border-gold hover:text-gold"
            }`}
          >
            <Icon id={s.id} />
            <span>{showHandles ? s.handle : s.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
