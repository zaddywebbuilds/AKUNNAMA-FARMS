"use client";

import { useRef, useState } from "react";
import { video, videoContext } from "@/content/media";
import { asset } from "@/lib/asset";
import { mediaEnquiry } from "@/lib/enquiry";
import { WhatsAppIcon } from "./Button";

/**
 * Documentary-style video card. The poster image loads first and the video
 * file is only fetched once the visitor presses play, which keeps the page
 * light on mobile data. Playback starts muted and controls are always shown.
 */
export function VideoCard({
  id,
  caption,
  className = "",
  ratio = "9 / 16",
  enquire = true,
  heading,
}: {
  id: string;
  caption?: string;
  className?: string;
  ratio?: string;
  /** Shows a WhatsApp button that names this clip. */
  enquire?: boolean;
  heading?: string;
}) {
  const v = video(id);
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const start = () => {
    setPlaying(true);
    requestAnimationFrame(() => void ref.current?.play());
  };

  return (
    <figure className={`group ${className}`}>
      <div
        className="relative overflow-hidden rounded-card bg-deep shadow-lift"
        style={{ aspectRatio: ratio }}
      >
        {playing ? (
          <video
            ref={ref}
            src={asset(v.src)}
            poster={asset(v.poster)}
            controls
            muted
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
            aria-label={v.alt}
          />
        ) : (
          <button
            type="button"
            onClick={start}
            className="group/btn absolute inset-0 h-full w-full cursor-pointer"
            aria-label={`Play video: ${v.alt}`}
          >
            <img
              src={asset(v.poster)}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 group-hover/btn:scale-105"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-deep/85 via-deep/15 to-transparent" />
            <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold/95 shadow-float transition-transform duration-300 group-hover/btn:scale-110">
              <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 text-deep" fill="currentColor">
                <path d="M8 5.5v13a1 1 0 0 0 1.52.85l10.5-6.5a1 1 0 0 0 0-1.7L9.52 4.65A1 1 0 0 0 8 5.5Z" />
              </svg>
            </span>
            <span className="absolute bottom-0 left-0 right-0 p-4 text-left">
              <span className="block font-display text-[0.95rem] font-bold leading-snug text-ivory">
                {caption ?? v.alt}
              </span>
              <span className="mt-1 block text-[0.78rem] text-ivory/70">
                {Math.round(v.duration)} seconds · {videoContext(id)}
              </span>
            </span>
          </button>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-3 text-[0.88rem] leading-relaxed text-deep/65">
          {caption}
        </figcaption>
      ) : null}

      {enquire ? (
        <a
          href={mediaEnquiry({
            heading: heading ?? "animal",
            caption: caption ?? v.alt,
            reference: v.id,
            fileUrl: v.poster,
            kind: "video",
          })}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-forest/15 px-4 py-2 font-display text-[0.82rem] font-bold text-forest transition-colors hover:border-[#1f8f4e] hover:text-[#1f8f4e]"
        >
          <WhatsAppIcon className="text-[#1f8f4e]" />
          Ask about this
        </a>
      ) : null}
    </figure>
  );
}
