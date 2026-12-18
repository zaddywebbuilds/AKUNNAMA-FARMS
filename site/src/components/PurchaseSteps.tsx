import { Button, ArrowRight, WhatsAppIcon } from "./Button";
import { VideoCard } from "./VideoCard";
import { waLink } from "@/config/site";

/**
 * The farm's real purchasing process, as the owner described it.
 *
 * The short clips are illustrations of each step, not footage of this farm.
 * Each one says so under the video.
 */
const steps: { title: string; copy: string; video?: string }[] = [
  {
    title: "Tell us what you need",
    copy: "Tell us the animal, the size, how many and when.",
    video: "step-enquiry",
  },
  {
    title: "Review available livestock",
    copy: "We send pictures of what we have, with the price.",
    video: "step-pictures",
  },
  {
    title: "Choose your animal",
    copy: "Pick the one that suits your needs and budget.",
    video: "step-choose",
  },
  {
    title: "Confirm payment",
    copy: "We agree the price and how you pay, with you.",
    video: "step-agree",
  },
  {
    title: "Collect or take delivery",
    copy: "Collect it here, or we deliver to your location.",
    video: "market-clip-37",
  },
];

export function PurchaseSteps({
  tone = "ivory",
}: {
  tone?: "ivory" | "soft";
}) {
  return (
    <div>
      <ol className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map((step, i) => (
          <li
            key={step.title}
            className={`reveal relative flex h-full flex-col overflow-hidden rounded-card border border-forest/10 shadow-lift ${
              tone === "soft" ? "bg-white" : "bg-neutral-soft"
            }`}
          >
            {step.video ? (
              <VideoCard
                id={step.video}
                ratio="16 / 9"
                enquire={false}
                compact
              />
            ) : null}

            <div className="flex flex-1 flex-col p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold font-display text-[1rem] font-extrabold text-deep">
                {i + 1}
              </span>
              <h3 className="mt-3.5 font-display text-[1.02rem] font-bold leading-snug text-forest">
                {step.title}
              </h3>
              <p className="mt-2 text-[0.89rem] leading-relaxed text-deep/70">
                {step.copy}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-4 text-[0.8rem] text-deep/55">
        Steps one to four are illustrations. The last clip was filmed at a
        livestock market.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Button href={waLink("price")} variant="primary" external>
          <WhatsAppIcon />
          Start your livestock enquiry
        </Button>
        <Button href="/marketplace" variant="outline">
          See what we sell
          <ArrowRight />
        </Button>
      </div>
    </div>
  );
}
