"use client";

import { useEffect, useRef, useState } from "react";
import { video, videoContext } from "@/content/media";
import { asset } from "@/lib/asset";
import { videoPolicy, requestPlay, stopPlay } from "@/lib/connection";
import { mediaEnquiry } from "@/lib/enquiry";
import { WhatsAppIcon } from "./Button";

/**
 * A clip from the farm.
 *
 * On a connection that can carry it, the clip loads and starts playing by
 * itself once it scrolls into view, muted and looping, and pauses again when
 * it scrolls away so nothing plays off screen. On a slow connection, with
 * data saver on, or when the visitor prefers reduced motion, only the poster
 * image loads and playing is a tap. Either way nothing downloads until the
 * clip is near the screen.
 */
export function VideoCard({
  id,
  caption,
  className = "",
  ratio,
  enquire = true,
  heading,
  compact = false,
  onDark = false,
}: {
  id: string;
  caption?: string;
  className?: string;
  /** Leave out and the frame takes the clip's own shape, so there are no
   * black bars and nothing is cut off. */
  ratio?: string;
  enquire?: boolean;
  heading?: string;
  compact?: boolean;
  /** Set on a dark section, so the caption and button stay readable. */
  onDark?: boolean;
}) {
  const v = video(id);
  const isIllustration = v.context === "illustration";
  const frameRatio = ratio ?? `${v.w} / ${v.h}`;

  const frame = useRef<HTMLDivElement>(null);
  const videoEl = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [started, setStarted] = useState(false);

  // Mount the clip while it is on screen. With preload="none" that costs no
  // bandwidth until it actually plays.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;

    const { autoplay: allowed, maxConcurrent } = videoPolicy();
    setAutoplay(allowed);
    if (!allowed) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          const node = videoEl.current;
          if (node) requestPlay(node, maxConcurrent);
        } else if (videoEl.current) {
          stopPlay(videoEl.current);
        }
      },
      { threshold: 0.25, rootMargin: "0px" },
    );
    io.observe(el);

    return () => {
      if (videoEl.current) stopPlay(videoEl.current);
      io.disconnect();
    };
  }, []);

  // Start playing as soon as the element exists, if it is already on screen.
  useEffect(() => {
    if (!active || !autoplay) return;
    const node = videoEl.current;
    if (!node) return;
    const { maxConcurrent } = videoPolicy();
    requestPlay(node, maxConcurrent);
  }, [active, autoplay]);

  const playOnTap = () => {
    setActive(true);
    setStarted(true);
    requestAnimationFrame(() => void videoEl.current?.play().catch(() => {}));
  };

  const showsPoster = !active || (!autoplay && !started);

  return (
    <figure className={`group ${className}`} ref={frame}>
      <div
        className="relative overflow-hidden rounded-card bg-deep shadow-lift"
        style={{ aspectRatio: frameRatio }}
      >
        {active ? (
          <video
            ref={videoEl}
            src={asset(v.src)}
            poster={asset(v.poster)}
            muted
            loop={autoplay}
            playsInline
            controls={!autoplay || started}
            preload="none"
            className="h-full w-full object-contain"
            aria-label={v.alt}
          />
        ) : null}

        {showsPoster && !active ? (
          <button
            type="button"
            onClick={playOnTap}
            className="group/btn absolute inset-0 h-full w-full cursor-pointer"
            aria-label={`Play video: ${v.alt}`}
          >
            <img
              src={asset(v.poster)}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain transition-transform duration-700 group-hover/btn:scale-[1.03]"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-deep/80 via-transparent to-transparent" />
            <span
              className={`absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold/95 shadow-float transition-transform duration-300 group-hover/btn:scale-110 ${
                compact ? "h-11 w-11" : "h-16 w-16"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className={`ml-1 text-deep ${compact ? "h-5 w-5" : "h-7 w-7"}`}
                fill="currentColor"
              >
                <path d="M8 5.5v13a1 1 0 0 0 1.52.85l10.5-6.5a1 1 0 0 0 0-1.7L9.52 4.65A1 1 0 0 0 8 5.5Z" />
              </svg>
            </span>
            {compact ? (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep/85 to-transparent px-3 pb-2 pt-8 text-left">
                <span className="block text-[0.68rem] leading-tight text-ivory/75">
                  {videoContext(id)}
                </span>
              </span>
            ) : (
              <span className="absolute bottom-0 left-0 right-0 p-4 text-left">
                <span className="block font-display text-[0.95rem] font-bold leading-snug text-ivory">
                  {caption ?? v.alt}
                </span>
                <span className="mt-1 block text-[0.78rem] text-ivory/70">
                  {isIllustration
                    ? videoContext(id)
                    : `${Math.round(v.duration)} seconds · ${videoContext(id)}`}
                </span>
              </span>
            )}
          </button>
        ) : null}

        {active && autoplay && !started ? (
          <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-deep/80 to-transparent px-3 pb-2 pt-8">
            <span className="block text-[0.68rem] leading-tight text-ivory/75">
              {videoContext(id)}
            </span>
          </span>
        ) : null}
      </div>

      {caption && !compact ? (
        <figcaption className={`mt-3 text-[0.88rem] leading-relaxed ${onDark ? "text-ivory/70" : "text-deep/65"}`}>
          {caption}
        </figcaption>
      ) : null}

      {enquire && !isIllustration ? (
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
          className={`mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border-2 px-4 py-2 font-display text-[0.82rem] font-bold transition-colors ${
            onDark
              ? "border-ivory/30 text-ivory hover:border-gold hover:text-gold"
              : "border-forest/15 text-forest hover:border-[#1f8f4e] hover:text-[#1f8f4e]"
          }`}
        >
          <WhatsAppIcon className={onDark ? "text-gold" : "text-[#1f8f4e]"} />
          Ask about this
        </a>
      ) : null}
    </figure>
  );
}
