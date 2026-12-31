import { useMemo, type SVGProps } from "react";
import { cn } from "../lib/cn";
import { qrMatrix, qrPath } from "../lib/qr";

export interface QrCodeProps extends Omit<SVGProps<SVGSVGElement>, "children" | "viewBox"> {
  /** The link or text inside. Shorter is easier to scan. Up to 2,331 bytes. */
  value: string;
  /** What it does, such as "Scan to join". Read out. */
  label: string;
}

/** A code for a phone camera, made on the spot. Always dark on white with a white edge, so cameras can read it in every theme. */
export function QrCode({ value, label, className, ...props }: QrCodeProps) {
  const { size, d } = useMemo(() => {
    const matrix = qrMatrix(value);
    return { size: matrix.length, d: qrPath(matrix) };
  }, [value]);
  return (
    <svg data-jiab="qr-code" role="img" aria-label={label} viewBox={`-2 -2 ${size + 4} ${size + 4}`} shapeRendering="crispEdges" className={cn("block aspect-square w-48 max-w-full rounded-2xl bg-white forced-color-adjust-none", className)} {...props}>
      <path d={d} fill="var(--jiab-dark)" />
    </svg>
  );
}
