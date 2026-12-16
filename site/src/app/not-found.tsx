import Link from "next/link";
import { Section } from "@/components/Section";
import { Button, ArrowRight, WhatsAppIcon } from "@/components/Button";
import { waLink } from "@/config/site";

export default function NotFound() {
  return (
    <Section tone="ivory" className="py-10 md:py-20">
      <div className="wrap max-w-2xl text-center">
        <p className="eyebrow">Page not found</p>
        <h1 className="h-section mt-4 text-forest">
          That page isn&apos;t here.
        </h1>
        <p className="lede mt-5 text-deep/70">
          The page you were looking for has moved or never existed. The
          livestock, though, is where it always is.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button href="/livestock" variant="primary">
            Browse livestock
            <ArrowRight />
          </Button>
          <Button href={waLink("general")} variant="outline" external>
            <WhatsAppIcon className="text-[#1f8f4e]" />
            Ask the farm
          </Button>
        </div>
        <p className="mt-8 text-[0.9rem] text-deep/60">
          Or go back to the{" "}
          <Link
            href="/"
            className="font-bold text-forest underline decoration-gold underline-offset-4"
          >
            home page
          </Link>
          .
        </p>
      </div>
    </Section>
  );
}
