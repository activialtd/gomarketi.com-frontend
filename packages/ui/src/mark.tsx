import { useId, type SVGProps } from "react";

type MarkProps = SVGProps<SVGSVGElement> & {
  title?: string;
  /** Kept for callers that ask for it; the glyph is always one colour now. */
  monochrome?: boolean;
};

/** Brand colours, lifted from the logo artwork. */
export const BRAND_GREEN = "#046244";
export const BRAND_ORANGE = "#FDA618";

/**
 * The Wojalo basket as a flat, one-colour glyph painted in `currentColor`,
 * so `text-*` classes tint it. Use it for watermarks, bullets and other
 * decoration. For the logo itself use <MarkBadge>, the full-colour artwork.
 *
 * The viewBox is 64 x 52: set a width and let the height follow.
 */
export function Mark({ className, title, monochrome: _monochrome, ...rest }: MarkProps) {
  const id = `wj-mark-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      viewBox="0 0 64 52"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      fill="currentColor"
      {...rest}
    >
      <defs>
        <mask id={id}>
          <rect width="64" height="52" fill="#fff" />
          <path
            d="M0 30.5 Q32 38.5 64 30.5 L64 34 Q32 42 0 34 Z M0 39.5 Q32 46.5 64 39.5 L64 42.3 Q32 49.3 0 42.3 Z"
            fill="#000"
          />
        </mask>
      </defs>
      <path
        fillRule="evenodd"
        d="M32 3 C49 3 62 8 62 14 C62 20 49 25 32 25 C15 25 2 20 2 14 C2 8 15 3 32 3 Z M32 8.5 C44 8.5 54 10.8 54 13.8 C54 16.8 44 19 32 19 C20 19 10 16.8 10 13.8 C10 10.8 20 8.5 32 8.5 Z"
      />
      <path
        mask={`url(#${id})`}
        d="M4.5 20 C10 25.5 20 28.5 32 28.5 C44 28.5 54 25.5 59.5 20 C58 37 46 50 32 50 C18 50 6 37 4.5 20 Z"
      />
    </svg>
  );
}

/**
 * The real logo mark: the woven basket on its green disc. Each app serves the
 * artwork from /brand/mark-*.png. Size it with a width class (`w-10`).
 */
export function MarkBadge({ className, title = "Wojalo" }: { className?: string; title?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/mark-256.png"
      alt={title}
      width={256}
      height={256}
      className={`aspect-square rounded-full ${className ?? ""}`}
      draggable={false}
    />
  );
}
