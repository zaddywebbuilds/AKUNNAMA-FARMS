/**
 * How much video this visitor's connection can afford.
 *
 * Nigerian mobile data is the normal case for this website, so clips start by
 * themselves but never all at once. On a fast connection a few run together;
 * on 3G only one plays at a time; on 2G, with data saver on, or when the
 * visitor prefers less motion, nothing loads until they tap.
 */
type NetworkInformation = {
  effectiveType?: string;
  saveData?: boolean;
};

export function videoPolicy(): { autoplay: boolean; maxConcurrent: number } {
  if (typeof window === "undefined") return { autoplay: false, maxConcurrent: 0 };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return { autoplay: false, maxConcurrent: 0 };

  const nav = navigator as Navigator & { connection?: NetworkInformation };
  const conn = nav.connection;

  if (conn?.saveData) return { autoplay: false, maxConcurrent: 0 };

  const type = conn?.effectiveType ?? "4g";
  if (/(^|-)2g$/.test(type)) return { autoplay: false, maxConcurrent: 0 };
  if (/(^|-)3g$/.test(type)) return { autoplay: true, maxConcurrent: 1 };

  return { autoplay: true, maxConcurrent: 3 };
}

/**
 * Keeps the number of clips playing at once within the limit, by pausing the
 * one that has been running longest. Nothing can be locked out: a clip that
 * asks to play always gets to play.
 */
let running: HTMLVideoElement[] = [];

export function requestPlay(el: HTMLVideoElement, max: number): void {
  running = running.filter((v) => v !== el && !v.paused);
  while (running.length >= Math.max(1, max)) {
    const oldest = running.shift();
    oldest?.pause();
  }
  running.push(el);
  void el.play().catch(() => {});
}

export function stopPlay(el: HTMLVideoElement): void {
  running = running.filter((v) => v !== el);
  el.pause();
}
