import { contact, site } from "@/config/site";
import { basePath } from "./asset";

/**
 * Builds the absolute URL of a public file, so it can be sent to WhatsApp.
 * WhatsApp shows a preview of the link, which lets the farm see straight away
 * which animal the customer is asking about.
 */
export function absoluteUrl(path: string): string {
  let root = site.url.replace(/\/$/, "");
  // The configured site URL may already include the deployment sub-folder,
  // so only add the base path when it is not there already.
  if (basePath && root.endsWith(basePath)) {
    root = root.slice(0, -basePath.length);
  }
  return `${root}${basePath}${path}`;
}

export function waUrl(message: string): string {
  return `https://wa.me/${contact.whatsapp.e164}?text=${encodeURIComponent(message)}`;
}

/**
 * A WhatsApp enquiry about one specific photograph or clip.
 *
 * The message names what the customer is looking at, carries a short
 * reference, and links to the file itself.
 */
export function mediaEnquiry({
  heading,
  caption,
  reference,
  fileUrl,
  kind = "photograph",
}: {
  heading: string;
  caption?: string;
  reference: string;
  fileUrl: string;
  kind?: "photograph" | "video";
}): string {
  const lines = [
    `Hello Akunnama Farms, I am interested in this ${heading.toLowerCase()} from your website.`,
    "",
    caption ? `${kind === "video" ? "Clip" : "Picture"}: ${caption}` : null,
    `Reference: ${reference}`,
    absoluteUrl(fileUrl),
    "",
    "Please tell me what is available and the price.",
  ].filter(Boolean) as string[];
  return waUrl(lines.join("\n"));
}
