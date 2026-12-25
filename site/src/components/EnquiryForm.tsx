"use client";

import { useState } from "react";
import { contact, telLink } from "@/config/site";
import { WhatsAppIcon, ArrowRight } from "./Button";

type Field = {
  name: string;
  label: string;
  type?: "text" | "tel" | "email" | "number" | "date" | "textarea" | "select";
  required?: boolean;
  options?: string[];
  placeholder?: string;
  hint?: string;
};

/**
 * Enquiry form.
 *
 * WhatsApp is still how the conversation happens: the visitor presses send
 * themselves, and no success message is shown unless WhatsApp actually
 * opened. What has changed is that a copy is also posted to the farm's own
 * records first, so an enquiry that never reaches WhatsApp, or arrives
 * when nobody is looking, is not simply lost.
 *
 * That copy is sent quietly. If it fails, or there is no address
 * configured, the visitor is not told and WhatsApp opens exactly as
 * before. Their enquiry is not the place to surface our plumbing.
 */

const FEED_URL = process.env.NEXT_PUBLIC_FEED_URL ?? "";
const RECORD_URL = FEED_URL
  ? FEED_URL.replace(/\/feed\/listings\.json$/, "/api/enquiry")
  : "";

/** Finds a field by the words in its label, whatever page it is on. */
function pick(values: Record<string, string>, fields: Field[], words: string[]) {
  for (const field of fields) {
    const label = field.label.toLowerCase();
    if (words.some((w) => label.includes(w))) {
      const value = (values[field.name] ?? "").trim();
      if (value) return value;
    }
  }
  return "";
}
export function EnquiryForm({
  fields,
  heading,
  intro,
  submitLabel = "Send on WhatsApp",
  messageTitle,
}: {
  fields: Field[];
  heading: string;
  intro?: string;
  submitLabel?: string;
  messageTitle: string;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [handedOff, setHandedOff] = useState(false);

  const set = (name: string, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => {
      if (!e[name]) return e;
      const next = { ...e };
      delete next[name];
      return next;
    });
  };

  const validate = () => {
    const next: Record<string, string> = {};
    for (const f of fields) {
      const value = (values[f.name] ?? "").trim();
      if (f.required && !value) next[f.name] = `${f.label} is required.`;
      else if (f.type === "tel" && value && !/^[0-9+()\s-]{7,}$/.test(value))
        next[f.name] = "Please enter a valid phone number.";
      else if (f.type === "email" && value && !/^\S+@\S+\.\S+$/.test(value))
        next[f.name] = "Please enter a valid email address.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  /**
   * Posts a copy to the farm, without holding anything up. keepalive lets
   * it finish even as WhatsApp takes over the tab.
   */
  const record = (everything: string) => {
    if (!RECORD_URL) return;
    const name = pick(values, fields, ["name"]);
    const phone = pick(values, fields, ["phone", "whatsapp", "number"]);
    const email = pick(values, fields, ["email"]);
    if (!name || (!phone && !email)) return;

    void fetch(RECORD_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        name,
        phone,
        email,
        interest: pick(values, fields, ["livestock", "animal", "interested", "looking"]),
        quantity: pick(values, fields, ["quantity", "how many", "number of"]),
        budget: pick(values, fields, ["budget"]),
        wantedFor: pick(values, fields, ["date", "when", "occasion"]),
        destination: pick(values, fields, ["location", "deliver", "address", "where"]),
        message: everything,
        website: "",
      }),
    }).catch(() => {
      /* the visitor is going to WhatsApp either way */
    });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      const first = fields.find((f) => errors[f.name] || !values[f.name]?.trim());
      if (first) document.getElementById(`f-${first.name}`)?.focus();
      return;
    }
    const lines = fields
      .map((f) => {
        const value = (values[f.name] ?? "").trim();
        return value ? `${f.label}: ${value}` : null;
      })
      .filter(Boolean)
      .join("\n");
    const message = `${messageTitle}\n\n${lines}`;
    record(lines);
    const url = `https://wa.me/${contact.whatsapp.e164}?text=${encodeURIComponent(message)}`;
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (win) setHandedOff(true);
    else window.location.href = url;
  };

  return (
    <div className="rounded-card border border-forest/12 bg-white p-6 shadow-lift md:p-8">
      <h2 className="h-sub font-display text-forest">{heading}</h2>
      {intro ? (
        <p className="mt-3 text-[0.95rem] leading-relaxed text-deep/70">{intro}</p>
      ) : null}

      <form onSubmit={onSubmit} noValidate className="mt-7 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map((f) => {
            const isWide = f.type === "textarea";
            const err = errors[f.name];
            const common = {
              id: `f-${f.name}`,
              name: f.name,
              value: values[f.name] ?? "",
              "aria-invalid": err ? true : undefined,
              "aria-describedby": err
                ? `e-${f.name}`
                : f.hint
                  ? `h-${f.name}`
                  : undefined,
              className: `w-full rounded-xl border-2 bg-neutral-soft/50 px-4 py-3 text-[0.95rem] text-deep transition-colors placeholder:text-deep/35 focus:bg-white focus:outline-none ${
                err
                  ? "border-red-600/60 focus:border-red-700"
                  : "border-forest/12 focus:border-gold"
              }`,
            };
            return (
              <div key={f.name} className={isWide ? "sm:col-span-2" : ""}>
                <label
                  htmlFor={`f-${f.name}`}
                  className="mb-2 block font-display text-[0.85rem] font-bold text-forest"
                >
                  {f.label}
                  {f.required ? (
                    <span className="ml-1 text-gold" aria-hidden="true">
                      *
                    </span>
                  ) : (
                    <span className="ml-2 font-sans text-[0.75rem] font-normal text-deep/45">
                      optional
                    </span>
                  )}
                </label>

                {f.type === "textarea" ? (
                  <textarea
                    {...common}
                    rows={4}
                    placeholder={f.placeholder}
                    onChange={(e) => set(f.name, e.target.value)}
                  />
                ) : f.type === "select" ? (
                  <select
                    {...common}
                    onChange={(e) => set(f.name, e.target.value)}
                  >
                    <option value="">Please choose…</option>
                    {f.options?.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    {...common}
                    type={f.type ?? "text"}
                    inputMode={f.type === "tel" ? "tel" : undefined}
                    placeholder={f.placeholder}
                    onChange={(e) => set(f.name, e.target.value)}
                  />
                )}

                {err ? (
                  <p id={`e-${f.name}`} role="alert" className="mt-1.5 text-[0.8rem] font-semibold text-red-700">
                    {err}
                  </p>
                ) : f.hint ? (
                  <p id={`h-${f.name}`} className="mt-1.5 text-[0.8rem] text-deep/50">
                    {f.hint}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="rounded-xl bg-neutral-soft px-4 py-3.5 text-[0.84rem] leading-relaxed text-deep/70">
          Pressing the button below opens WhatsApp with your answers already
          written out. You send the message yourself, and the farm replies to
          you directly. Nothing is ordered or reserved until you have spoken
          with the farm.
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#1f8f4e] px-6 py-3 font-display text-[0.95rem] font-bold text-white transition-colors hover:bg-[#19793f] active:scale-[0.98]"
          >
            <WhatsAppIcon />
            {submitLabel}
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
            WhatsApp has been opened in a new tab with your enquiry. Press send
            there to deliver it to the farm.
          </p>
        ) : null}
      </form>
    </div>
  );
}
