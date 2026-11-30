// The symbol itself lives in @wojalo/ui so the dashboard and the marketing
// site cannot drift apart. Re-exported here because the site imports it by
// this path in a dozen places, and the lockup below is site-specific.
export { Mark, MarkBadge, BRAND_GREEN, BRAND_ORANGE } from "@wojalo/ui";
import { MarkBadge } from "@wojalo/ui";

/**
 * Full lockup: the symbol beside the Wọjàlọ wordmark (Yoruba: wọ ọjà lọ,
 * "step into the market"), which is how the
 * brand sets it horizontally. `tone` picks the treatment for the ground it
 * sits on.
 */
export function Wordmark({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  const textColor = tone === "light" ? "text-white" : "text-primary";

  return (
    <span className={`inline-flex items-center gap-2.5 ${className ?? ""}`}>
      <MarkBadge className="w-8 shrink-0" />
      <span
        className={`font-[family-name:var(--font-display)] text-[20px] font-extrabold leading-none tracking-tight ${textColor}`}
      >
        Wọjàlọ
      </span>
    </span>
  );
}
