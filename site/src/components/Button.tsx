import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "outline" | "gold" | "ghost";

const base =
  "inline-flex items-center justify-center gap-2.5 rounded-full font-display font-bold tracking-tight transition-all duration-300 active:scale-[0.98]";

const sizes = {
  md: "min-h-12 px-6 py-3 text-[0.95rem]",
  lg: "min-h-[3.5rem] px-8 py-3.5 text-[1.12rem] gap-3",
} as const;

const variants: Record<Variant, string> = {
  primary:
    "bg-forest text-ivory hover:bg-deep shadow-[0_10px_30px_-12px_rgba(11,48,24,0.7)] hover:shadow-[0_16px_40px_-14px_rgba(11,48,24,0.8)]",
  gold: "bg-gold text-deep hover:bg-gold-soft shadow-[0_10px_30px_-12px_rgba(221,165,32,0.8)]",
  outline:
    "border-2 border-forest/25 bg-white/70 text-forest hover:border-forest/60 hover:bg-white",
  ghost: "text-ivory border-2 border-ivory/30 hover:border-gold hover:text-gold",
};

export function Button({
  href,
  children,
  variant = "primary",
  size = "md",
  className = "",
  external = false,
  ...rest
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: keyof typeof sizes;
  className?: string;
  external?: boolean;
} & Record<string, unknown>) {
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`;
  if (external || href.startsWith("http") || href.startsWith("tel:")) {
    return (
      <a
        href={href}
        className={cls}
        {...(href.startsWith("http")
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
    </Link>
  );
}

export function ArrowRight({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`h-[1.05em] w-[1.05em] shrink-0 ${className}`}
    >
      <path
        d="M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={`h-[1.15em] w-[1.15em] shrink-0 ${className}`}
    >
      <path d="M12.04 2c-5.46 0-9.9 4.44-9.9 9.9 0 1.75.46 3.45 1.32 4.95L2 22l5.3-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.44 9.9-9.9 0-2.64-1.03-5.13-2.9-7A9.82 9.82 0 0 0 12.04 2Zm0 18.02h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.05-.2-.31a8.18 8.18 0 0 1-1.26-4.36c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.82c0 4.54-3.7 8.22-8.24 8.22Zm4.52-6.16c-.25-.13-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.25-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.13-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.12.25-.29.37-.44.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31s-.87.85-.87 2.07.89 2.4 1.02 2.57c.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.17-.48-.29Z" />
    </svg>
  );
}
