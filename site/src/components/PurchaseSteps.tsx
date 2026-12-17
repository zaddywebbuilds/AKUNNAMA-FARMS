import { Button, ArrowRight, WhatsAppIcon } from "./Button";
import { waLink } from "@/config/site";

/**
 * The farm's real purchasing process, as the owner described it: the buyer
 * says what they need, the farm sends pictures, the buyer chooses, they agree
 * payment, then collection or delivery.
 */
const steps = [
  {
    title: "Tell us what you need",
    copy: "Message us with the animal, the size, how many and when you need it.",
  },
  {
    title: "Review available livestock",
    copy: "We send pictures or video of the animals we actually have, with the price for each.",
  },
  {
    title: "Choose your animal",
    copy: "Pick the one that suits your requirements and your budget.",
  },
  {
    title: "Confirm payment",
    copy: "We agree the price and the payment arrangement directly with you.",
  },
  {
    title: "Collect or take delivery",
    copy: "Come to the farm for it, or we arrange delivery to your location.",
  },
];

export function PurchaseSteps({
  tone = "ivory",
}: {
  tone?: "ivory" | "soft";
}) {
  return (
    <div>
      <ol className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
        {steps.map((step, i) => (
          <li
            key={step.title}
            className={`reveal relative flex flex-col rounded-card border border-forest/10 p-5 shadow-lift ${
              tone === "soft" ? "bg-white" : "bg-neutral-soft"
            }`}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold font-display text-[1.05rem] font-extrabold text-deep">
              {i + 1}
            </span>
            <h3 className="mt-4 font-display text-[1.05rem] font-bold leading-snug text-forest">
              {step.title}
            </h3>
            <p className="mt-2 text-[0.9rem] leading-relaxed text-deep/70">
              {step.copy}
            </p>
            {i < steps.length - 1 ? (
              <span
                aria-hidden="true"
                className="absolute -right-2.5 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-gold lg:block"
              >
                <svg viewBox="0 0 24 24" fill="none">
                  <path
                    d="m9 5 7 7-7 7"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            ) : null}
          </li>
        ))}
      </ol>

      <div className="mt-7 flex flex-wrap gap-3">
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
