"use client";

import { useState } from "react";
import { contact, deliveryAreas, telLink } from "@/config/site";
import { WhatsAppIcon, ArrowRight } from "./Button";

const LIVESTOCK = [
  "Cattle",
  "Goats",
  "Pigs",
  "Rams",
  "Sheep",
  "Fresh meat",
  "Not sure yet",
];

const SIZES = [
  "Small",
  "Medium",
  "Large",
  "Extra large",
  "I would like your advice",
];

const WHEN = [
  "As soon as possible",
  "Within two weeks",
  "Within a month",
  "For a specific date",
  "Just planning for now",
];

type Values = Record<string, string>;

/**
 * "Tell us what you're looking for".
 *
 * Mirrors how the farm actually sells: the buyer describes what they need,
 * the farm replies with pictures and prices. The form validates, then hands a
 * written-out message to WhatsApp. It never claims to have submitted anything,
 * and it never implies that what the buyer asked for is available.
 */
export function LivestockRequest({
  heading = "Tell Us What You're Looking For",
  intro = "Answer what you can. The more we know, the more useful our first reply will be.",
  defaultLivestock = "",
}: {
  heading?: string;
  intro?: string;
  defaultLivestock?: string;
}) {
  const [v, setV] = useState<Values>({ livestock: defaultLivestock });
  const [errors, setErrors] = useState<Values>({});
  const [handedOff, setHandedOff] = useState(false);

  const set = (name: string, value: string) => {
    setV((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const wantsDelivery = v.fulfilment === "Delivery";
  const hasDate = v.when === "For a specific date";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Values = {};
    if (!v.livestock) next.livestock = "Please choose what you are looking for.";
    if (!(v.name ?? "").trim()) next.name = "Please tell us your name.";
    if (!/^[0-9+()\s-]{7,}$/.test(v.phone ?? ""))
      next.phone = "Please enter a phone number we can reach you on.";
    if (wantsDelivery && !(v.destinationState ?? "").trim())
      next.destinationState = "Please choose a destination.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      document.getElementById(`lr-${Object.keys(next)[0]}`)?.focus();
      return;
    }

    const lines: string[] = [
      "LIVESTOCK REQUEST (from the Akunnama Farms website)",
      "",
      `Looking for: ${v.livestock}`,
    ];
    if (v.quantity) lines.push(`Quantity: ${v.quantity}`);
    if (v.size) lines.push(`Preferred size: ${v.size}`);
    if (v.budget) lines.push(`Approximate budget: ${v.budget}`);
    if (v.when) lines.push(`When needed: ${v.when}`);
    if (hasDate && v.date) lines.push(`Date needed: ${v.date}`);
    if (v.fulfilment) lines.push(`Collection or delivery: ${v.fulfilment}`);
    if (wantsDelivery && v.destinationState)
      lines.push(`Destination: ${[v.town, v.destinationState].filter(Boolean).join(", ")}`);
    lines.push(`Name: ${v.name}`, `Phone: ${v.phone}`);
    if (v.notes) lines.push("", `Notes: ${v.notes}`);

    const url = `https://wa.me/${contact.whatsapp.e164}?text=${encodeURIComponent(lines.join("\n"))}`;
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (win) setHandedOff(true);
    else window.location.href = url;
  };

  const field =
    "w-full rounded-xl border-2 border-forest/12 bg-neutral-soft/50 px-4 py-3 text-[0.95rem] text-deep transition-colors placeholder:text-deep/35 focus:border-gold focus:bg-white focus:outline-none";
  const label =
    "mb-2 block font-display text-[0.85rem] font-bold text-forest";

  return (
    <div className="rounded-card border border-forest/12 bg-white p-6 shadow-lift md:p-8">
      <h2 className="h-sub font-display text-forest">{heading}</h2>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-deep/70">{intro}</p>

      <form onSubmit={submit} noValidate className="mt-7 space-y-5">
        <div>
          <span className={label} id="lr-livestock-label">
            What are you looking for?
            <span className="ml-1 text-gold" aria-hidden="true">*</span>
          </span>
          <div
            role="radiogroup"
            aria-labelledby="lr-livestock-label"
            className="flex flex-wrap gap-2"
          >
            {LIVESTOCK.map((item, i) => {
              const on = v.livestock === item;
              return (
                <button
                  key={item}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  id={i === 0 ? "lr-livestock" : undefined}
                  onClick={() => set("livestock", item)}
                  className={`min-h-11 rounded-full px-4 py-2 font-display text-[0.88rem] font-bold transition-colors ${
                    on
                      ? "bg-forest text-ivory"
                      : "border-2 border-forest/15 text-forest hover:border-forest/45"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
          {errors.livestock ? (
            <p role="alert" className="mt-2 text-[0.8rem] font-semibold text-red-700">
              {errors.livestock}
            </p>
          ) : null}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="lr-quantity">
              How many?
              <span className="ml-2 font-sans text-[0.75rem] font-normal text-deep/45">optional</span>
            </label>
            <input
              id="lr-quantity"
              className={field}
              value={v.quantity ?? ""}
              placeholder="e.g. 1, or 6"
              onChange={(e) => set("quantity", e.target.value)}
            />
          </div>

          <div>
            <label className={label} htmlFor="lr-size">
              What size do you prefer?
              <span className="ml-2 font-sans text-[0.75rem] font-normal text-deep/45">optional</span>
            </label>
            <select
              id="lr-size"
              className={field}
              value={v.size ?? ""}
              onChange={(e) => set("size", e.target.value)}
            >
              <option value="">Please choose…</option>
              {SIZES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className={label} htmlFor="lr-budget">
              Approximate budget
              <span className="ml-2 font-sans text-[0.75rem] font-normal text-deep/45">optional</span>
            </label>
            <input
              id="lr-budget"
              className={field}
              value={v.budget ?? ""}
              placeholder="e.g. ₦350,000"
              onChange={(e) => set("budget", e.target.value)}
            />
            <p className="mt-1.5 text-[0.8rem] text-deep/50">
              Telling us your budget helps us show you suitable animals. It does
              not guarantee an animal at that price.
            </p>
          </div>

          <div>
            <label className={label} htmlFor="lr-when">
              When do you need it?
              <span className="ml-2 font-sans text-[0.75rem] font-normal text-deep/45">optional</span>
            </label>
            <select
              id="lr-when"
              className={field}
              value={v.when ?? ""}
              onChange={(e) => set("when", e.target.value)}
            >
              <option value="">Please choose…</option>
              {WHEN.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>

          {hasDate ? (
            <div>
              <label className={label} htmlFor="lr-date">
                Which date?
              </label>
              <input
                id="lr-date"
                type="date"
                className={field}
                value={v.date ?? ""}
                onChange={(e) => set("date", e.target.value)}
              />
            </div>
          ) : null}

          <div>
            <label className={label} htmlFor="lr-fulfilment">
              Collection or delivery?
              <span className="ml-2 font-sans text-[0.75rem] font-normal text-deep/45">optional</span>
            </label>
            <select
              id="lr-fulfilment"
              className={field}
              value={v.fulfilment ?? ""}
              onChange={(e) => set("fulfilment", e.target.value)}
            >
              <option value="">Please choose…</option>
              <option>I will collect from the farm</option>
              <option>Delivery</option>
              <option>Not sure yet</option>
            </select>
          </div>

          {wantsDelivery ? (
            <>
              <div>
                <label className={label} htmlFor="lr-destinationState">
                  Destination
                  <span className="ml-1 text-gold" aria-hidden="true">*</span>
                </label>
                <select
                  id="lr-destinationState"
                  className={field}
                  value={v.destinationState ?? ""}
                  aria-invalid={errors.destinationState ? true : undefined}
                  onChange={(e) => set("destinationState", e.target.value)}
                >
                  <option value="">Please choose…</option>
                  {deliveryAreas.map((a) => (
                    <option key={a.name}>{a.name}</option>
                  ))}
                  <option>Somewhere else</option>
                </select>
                {errors.destinationState ? (
                  <p role="alert" className="mt-1.5 text-[0.8rem] font-semibold text-red-700">
                    {errors.destinationState}
                  </p>
                ) : null}
              </div>
              <div>
                <label className={label} htmlFor="lr-town">
                  Town or city
                  <span className="ml-2 font-sans text-[0.75rem] font-normal text-deep/45">optional</span>
                </label>
                <input
                  id="lr-town"
                  className={field}
                  value={v.town ?? ""}
                  placeholder="e.g. Aba"
                  onChange={(e) => set("town", e.target.value)}
                />
              </div>
            </>
          ) : null}

          <div>
            <label className={label} htmlFor="lr-name">
              Your name
              <span className="ml-1 text-gold" aria-hidden="true">*</span>
            </label>
            <input
              id="lr-name"
              className={field}
              value={v.name ?? ""}
              aria-invalid={errors.name ? true : undefined}
              onChange={(e) => set("name", e.target.value)}
            />
            {errors.name ? (
              <p role="alert" className="mt-1.5 text-[0.8rem] font-semibold text-red-700">
                {errors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label className={label} htmlFor="lr-phone">
              Phone number
              <span className="ml-1 text-gold" aria-hidden="true">*</span>
            </label>
            <input
              id="lr-phone"
              type="tel"
              inputMode="tel"
              className={field}
              value={v.phone ?? ""}
              aria-invalid={errors.phone ? true : undefined}
              onChange={(e) => set("phone", e.target.value)}
            />
            {errors.phone ? (
              <p role="alert" className="mt-1.5 text-[0.8rem] font-semibold text-red-700">
                {errors.phone}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <label className={label} htmlFor="lr-notes">
              Anything else we should know?
              <span className="ml-2 font-sans text-[0.75rem] font-normal text-deep/45">optional</span>
            </label>
            <textarea
              id="lr-notes"
              rows={3}
              className={field}
              value={v.notes ?? ""}
              onChange={(e) => set("notes", e.target.value)}
            />
          </div>
        </div>

        <div className="rounded-xl bg-neutral-soft px-4 py-3.5 text-[0.84rem] leading-relaxed text-deep/70">
          Pressing the button opens WhatsApp with your answers already written
          out. You send it yourself, and we reply with pictures of what is
          available and the price. Nothing is ordered or reserved until you and
          the farm have agreed it.
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#1f8f4e] px-6 py-3 font-display text-[0.95rem] font-bold text-white transition-colors hover:bg-[#19793f] active:scale-[0.98]"
          >
            <WhatsAppIcon />
            Send my request
          </button>
          <a
            href={telLink}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-forest/20 px-6 py-3 font-display text-[0.95rem] font-bold text-forest transition-colors hover:border-forest/50"
          >
            Call {contact.phone.display}
            <ArrowRight />
          </a>
        </div>

        {handedOff ? (
          <p role="status" className="text-[0.88rem] font-semibold text-forest">
            WhatsApp has been opened in a new tab with your request. Press send
            there to deliver it to the farm.
          </p>
        ) : null}
      </form>
    </div>
  );
}
