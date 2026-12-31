"use client";
import { useId, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { TableIcon } from "../icons";
import { heightOf, scaleOf, shares, slice, softLine, unbroken, type Scale } from "../lib/chart";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { IconButton } from "./icon-button";

/** One of the five chart colors. They are the same in every theme, and change with day and night. */
export type ChartColor = 1 | 2 | 3 | 4 | 5;

export interface ChartSeries {
  /** What the numbers are, such as "Cats". */
  name: string;
  /** One number for every label. `null` where nobody knows it. */
  values: readonly (number | null)[];
  /** By default the next one in line. Give it one of its own, and it keeps that when others come and go. */
  color?: ChartColor;
}

export interface ChartPart {
  /** What it is. */
  name: string;
  /** How much of it. Not a percentage, the chart works that out. */
  value: number;
  /** By default the next one in line. */
  color?: ChartColor;
}

interface FrameProps {
  /** What the chart shows, in one short sentence. */
  title: string;
  /** One more line, such as the period or where the numbers come from. */
  text?: ReactNode;
  /** How a number is written, such as "120 baht". @default (n) => n.toLocaleString("en-US") */
  format?: (value: number) => string;
  className?: string;
}

export interface BarChartProps extends FrameProps {
  /** What stands under the bars. */
  labels: readonly string[];
  /** The numbers. One to three series read well as bars. */
  series: readonly ChartSeries[];
  /** Height of the drawing in pixels. */
  height?: number;
  /** Name of the button that shows the numbers as a table. */
  tableLabel?: string;
}

export type LineChartProps = BarChartProps;

export interface PieChartProps extends FrameProps {
  /** The parts of the whole. The five biggest get a color, the rest go together. */
  parts: readonly ChartPart[];
  /** Under the sum in the middle, such as "votes". */
  totalLabel?: string;
  /** Name for everything after the five biggest. */
  otherLabel?: string;
}

const write = (n: number) => n.toLocaleString("en-US");
const colorOf = (color: ChartColor | undefined, i: number) => `var(--jiab-chart-${color ?? Math.min(i + 1, 6)})`;
/** One series alone is the color of the theme. */
const colorsOf = (series: readonly ChartSeries[]) => series.map((s, i) => (series.length === 1 && !s.color ? "var(--jiab-main)" : colorOf(s.color, i)));
/** Marks keep their colors in Windows high contrast, because there the color is the information. */
const mark = "forced-color-adjust-none";

function Frame({ title, text, end, className, children }: { title: string; text?: ReactNode; end?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <figure data-jiab="chart" className={cn("@container surface-panel raised chart-colors w-full min-w-0 overflow-clip rounded-[1.625rem] p-4.5 pb-5", className)}>
      <div className="mb-3.5 flex items-start justify-between gap-3">
        <figcaption className="min-w-0 flex-1 pt-0.5">
          <b lang={langOf(title)} className="block text-label text-balance">{title}</b>
          {text && <span lang={langOf(text)} className="mt-0.5 block text-note text-ink-soft">{text}</span>}
        </figcaption>
        {end}
      </div>
      {children}
    </figure>
  );
}

const Key = ({ color, line }: { color: string; line?: boolean }) => (
  <i className={cn("inline-block flex-none", mark, line ? "h-1.25 w-4.5 rounded-full" : "size-3.5 rounded-[0.3125rem]")} style={{ background: color }} />
);

/** Bars and lines stand in the same frame: a scale on the left, labels below, and the numbers of the place you point at. */
function Plot({ kind, title, text, labels, series, format = write, height = 220, tableLabel = "Show as a table", className, children }: BarChartProps & { kind: "bar" | "line"; children: (at: number | null, scale: Scale, colors: string[]) => ReactNode }) {
  const [at, setAt] = useState<number | null>(null);
  const [asTable, setAsTable] = useState(false);
  const id = useId();
  const count = labels.length;
  const colors = colorsOf(series);
  const scale = scaleOf(series.flatMap((s) => s.values.filter((v) => v !== null)));
  // a few bars say their number themselves, so nothing else has to
  const plain = kind === "bar" && series.length === 1 && count <= 8;
  const placeOf = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return Math.min(count - 1, Math.max(0, Math.floor(((event.clientX - box.left) / box.width) * count)));
  };
  const say = (value: number | null | undefined) => (value === null || value === undefined ? "–" : format(value));
  const [few, many] = [Math.ceil(count / 7), Math.ceil(count / 12)];
  const middle = at === null ? 0 : ((at + 0.5) / count) * 100;

  return (
    <Frame
      title={title}
      text={text}
      className={className}
      end={<IconButton size="sm" label={tableLabel} icon={<TableIcon />} pressed={asTable} onClick={() => setAsTable(!asTable)} className="-my-0.5" />}
    >
      {series.length > 1 && !asTable && (
        <ul aria-hidden="true" className="mb-3 flex flex-wrap gap-x-4.5 gap-y-1.5 text-note font-semibold">
          {series.map((s, i) => <li key={s.name} lang={langOf(s.name)} className="flex items-center gap-2"><Key color={colors[i]!} line={kind === "line"} />{s.name}</li>)}
        </ul>
      )}
      {!asTable && (
        <div aria-hidden="true" className="flex text-note font-semibold text-ink-soft select-none">
          {!plain && (
            <div className="relative mr-2.5 flex-none tabular-nums" style={{ height }}>
              {scale.ticks.map((tick) => (
                // every number holds the width, so the longest one decides
                <span key={tick} className="block h-0 text-right leading-none">
                  <span className="invisible">{format(tick)}</span>
                  <span className="absolute right-0 translate-y-1/2" style={{ bottom: `${heightOf(tick, scale)}%` }}>{format(tick)}</span>
                </span>
              ))}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div
              className={cn("relative touch-pan-y", plain && "mt-7")}
              style={{ height }}
              onPointerMove={(event) => event.pointerType !== "touch" && setAt(placeOf(event))}
              onPointerLeave={(event) => event.pointerType !== "touch" && setAt(null)}
              // a finger has no hover: one press shows the numbers, the same press again takes them away
              onPointerDown={(event) => {
                const place = placeOf(event);
                if (event.pointerType === "touch") setAt(place === at ? null : place);
              }}
            >
              {scale.ticks.map((tick) => (plain ? tick === 0 : true) && <i key={tick} className={cn("absolute inset-x-0 h-0.5 translate-y-1/2 rounded-full", tick === 0 ? "z-1 bg-outline" : "bg-panel-soft")} style={{ bottom: `${heightOf(tick, scale)}%` }} />)}
              {children(at, scale, colors)}
              {at !== null && !plain && (
                <div
                  className="pointer-events-none absolute top-0 z-3 grid w-max max-w-[72%] key gap-0.5 rounded-2xl surface-paper px-3 py-1.5 text-note leading-snug drop-shadow-[0_6px_10px_rgb(18_15_38/0.16)] [--lip-size:3px]"
                  // next to the place it is about, on the side with the most room, so it never covers it
                  style={middle > 50 ? { right: `calc(${100 - middle}% + ${50 / count}% + 2px)` } : { left: `calc(${middle}% + ${50 / count}% + 2px)` }}
                >
                  <span lang={langOf(labels[at])} className="truncate text-ink-soft">{labels[at]}</span>
                  {series.map((s, i) => (
                    <span key={s.name} className="flex min-w-0 items-center gap-2">
                      {series.length > 1 && <Key color={colors[i]!} line />}
                      <b className="tabular-nums">{say(s.values[at])}</b>
                      {series.length > 1 && <span lang={langOf(s.name)} className="min-w-0 leading-tight text-ink-soft">{s.name}</span>}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="mt-2 flex">
              {labels.map((label, i) => (
                <span key={i} lang={langOf(label)} className={cn("grid min-w-0 flex-1 justify-items-center leading-snug whitespace-nowrap", at === i && "text-ink")}>
                  {/* with little room only every second or third one is written, in its own place */}
                  <span className={cn(few === 1 && "max-w-full truncate", i % few && "invisible", i % many ? "@lg:invisible" : "@lg:visible")}>{label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
      <div className={asTable ? "overflow-x-auto" : "sr-only"}>
        <table aria-labelledby={id} className="w-full text-body moving:animate-[jiab-arrive_0.3s_ease-out]">
          <caption id={id} className="sr-only">{title}</caption>
          <thead>
            <tr className="text-note text-ink-soft">
              <td />
              {series.map((s, i) => <th key={s.name} scope="col" lang={langOf(s.name)} className="px-1.5 pb-1.5 text-right leading-tight font-semibold @sm:px-3"><span className="inline-flex items-center gap-1.5">{series.length > 1 && <Key color={colors[i]!} />}{s.name}</span></th>)}
            </tr>
          </thead>
          <tbody>
            {labels.map((label, i) => (
              <tr key={i} className="odd:bg-panel-soft">
                <th scope="row" lang={langOf(label)} className="rounded-l-xl px-2 py-1.5 @sm:px-3 text-left font-semibold">{label}</th>
                {series.map((s) => <td key={s.name} className="px-2 py-1.5 text-right font-bold @sm:px-3 tabular-nums last:rounded-r-xl">{say(s.values[i])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Frame>
  );
}

/** Amounts to compare: how much of each. */
export function BarChart(props: BarChartProps) {
  const { labels, series, format = write } = props;
  const alone = series.length === 1 && labels.length <= 8;
  return (
    <Plot kind="bar" {...props}>
      {(at, scale, colors) => {
        const zero = heightOf(0, scale);
        return (
          <div className="absolute inset-0 flex">
            {labels.map((_, i) => (
              <div key={i} className={cn("min-w-0 flex-1 rounded-xl", at === i && "bg-panel-soft")}>
                <div className="mx-auto flex h-full w-3/4 justify-center gap-0.5">
                {series.map((s, k) => {
                  const value = s.values[i];
                  if (value === null || value === undefined) return <span key={s.name} className="max-w-9 flex-1" />;
                  const down = value < 0;
                  const share = down ? value / scale.min : scale.max ? value / scale.max : 0;
                  return (
                    // the bar hangs behind the edge of its window and moves up from there, so nothing has to be measured again while it grows
                    <span key={s.name} className="relative max-w-9 flex-1">
                      <span className={cn("absolute inset-x-0", down ? "[clip-path:inset(0_-2rem_-2rem)]" : "[clip-path:inset(-2rem_-2rem_0)]")} style={down ? { top: `${100 - zero}%`, bottom: 0 } : { top: 0, bottom: `${zero}%` }}>
                        <span
                          className={cn("absolute inset-0 grid justify-items-center moving:animate-grow moving:transition-transform moving:duration-500 moving:ease-[cubic-bezier(0.3,1.25,0.5,1)]", down ? "items-end" : "items-start")}
                          style={{ transform: `translateY(${(down ? -1 : 1) * (1 - share) * 100}%)`, "--from": down ? "-100%" : "100%", animationDelay: `${i * 45 + k * 60}ms` } as CSSProperties}
                        >
                          {share > 0 && <span className={cn("absolute inset-x-0 shadow-[inset_-4px_0_0_rgb(18_15_38/0.14),inset_4px_0_0_rgb(255_255_255/0.28)]", mark, down ? "-top-8 bottom-0 rounded-b-[0.625rem]" : "top-0 -bottom-8 rounded-t-[0.625rem]")} style={{ background: colors[k] }} />}
                          {alone && <b className={cn("relative whitespace-nowrap text-ink tabular-nums", down ? "translate-y-full" : "-translate-y-full")}>{format(value)}</b>}
                        </span>
                      </span>
                    </span>
                  );
                })}
                </div>
              </div>
            ))}
          </div>
        );
      }}
    </Plot>
  );
}

/** How something changes over time. */
export function LineChart(props: LineChartProps) {
  const { labels, series } = props;
  const x = (i: number) => ((i + 0.5) / labels.length) * 100;
  return (
    <Plot kind="line" {...props}>
      {(at, scale, colors) => {
        const lines = series.map((s) => unbroken(labels.map((_, i) => {
          const value = s.values[i];
          return value === null || value === undefined ? null : ([x(i), 100 - heightOf(value, scale)] as const);
        })));
        const floor = 100 - heightOf(0, scale);
        return (
          <>
            {at !== null && <i className="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-outline" style={{ left: `${x(at)}%` }} />}
            <div className="absolute inset-0 moving:animate-draw">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("absolute inset-0 size-full overflow-visible", mark)}>
                {series.length === 1 && lines[0]!.filter((dots) => dots.length > 1).map((dots, k) => <path key={k} d={`${softLine(dots)}L${dots.at(-1)![0]} ${floor}L${dots[0]![0]} ${floor}z`} fill={colors[0]} opacity={0.14} />)}
                {lines.flatMap((pieces, i) => pieces.map((dots, k) => <path key={`${i} ${k}`} d={softLine(dots)} fill="none" stroke={colors[i]} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />))}
              </svg>
              {series.map((s, i) => s.values.map((value, k) => {
                if (value === null || k >= labels.length) return null;
                // a value with nothing on either side has no line, so its dot is all there is
                const lonely = (s.values[k - 1] ?? null) === null && (s.values[k + 1] ?? null) === null;
                const last = s.values.slice(k + 1).every((v) => v === null);
                return (
                  <i
                    key={`${i} ${k}`}
                    className={cn("absolute size-3.5 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-panel moving:transition-[scale,opacity] moving:duration-200 moving:ease-gentle", mark, at === k ? "scale-125" : !last && !lonely && "scale-50 opacity-0")}
                    style={{ left: `${x(k)}%`, bottom: `${heightOf(value, scale)}%`, background: colors[i] }}
                  />
                );
              }))}
            </div>
          </>
        );
      }}
    </Plot>
  );
}

const MOST_PARTS = 5;

/** The parts of one whole, two to six of them. To compare amounts that are close, use bars. */
export function PieChart({ title, text, parts, format = write, totalLabel, otherLabel = "Other", className }: PieChartProps) {
  const [at, setAt] = useState<number | null>(null);
  const colored = parts.map((p, i) => ({ ...p, value: Math.max(0, p.value), paint: colorOf(p.color, i) }));
  const big = new Set(colored.toSorted((a, b) => b.value - a.value).slice(0, colored.length > MOST_PARTS + 1 ? MOST_PARTS : MOST_PARTS + 1));
  const rest = colored.filter((p) => !big.has(p));
  const shown = colored.filter((p) => big.has(p)).map((p, i) => (rest.length ? { ...p, paint: colorOf(p.color, i) } : p));
  if (rest.length) shown.push({ name: otherLabel, value: rest.reduce((sum, p) => sum + p.value, 0), paint: colorOf(undefined, MOST_PARTS) });
  const total = shown.reduce((sum, p) => sum + p.value, 0);
  const percent = shares(shown.map((p) => p.value));
  const starts = shown.map((_, i) => shown.slice(0, i).reduce((sum, p) => sum + p.value, 0) / (total || 1));
  const now = at === null ? undefined : shown[at];
  const point = (i: number) => ({
    onPointerEnter: () => setAt(i),
    onPointerLeave: () => setAt(null),
  });
  return (
    <Frame title={title} text={text} className={className}>
      <div className="flex flex-col items-center gap-x-7 gap-y-4 @md:flex-row">
        <div aria-hidden="true" className="relative w-46 flex-none">
          <svg viewBox="0 0 100 100" className={cn("block w-full overflow-visible moving:animate-pop", mark)}>
            {total === 0 && <circle cx="50" cy="50" r="38" fill="none" strokeWidth="20" className="stroke-panel-soft" />}
            {shown.map((p, i) => p.value > 0 && (
              <path
                key={p.name}
                d={slice(starts[i]!, starts[i]! + p.value / total, 46, 30, 6)}
                fill={p.paint}
                stroke={p.paint}
                // the line around it makes the corners round
                strokeWidth="4"
                strokeLinejoin="round"
                className={cn("origin-center moving:transition-[scale,opacity] moving:duration-200 moving:ease-gentle", at === i ? "scale-104" : at !== null && "opacity-45")}
                {...point(i)}
              />
            ))}
          </svg>
          <span className="pointer-events-none absolute inset-[24%] grid content-center justify-items-center text-center leading-tight">
            <b className="text-title tabular-nums">{format(now ? now.value : total)}</b>
            <span lang={langOf(now ? now.name : totalLabel)} className="line-clamp-2 text-note leading-tight font-semibold text-ink-soft">{now ? now.name : totalLabel}</span>
          </span>
        </div>
        <ul className="w-full min-w-0 text-body font-semibold">
          {shown.map((p, i) => (
            <li key={p.name} className={cn("flex min-h-10 items-center gap-2.5 rounded-xl px-2.5", at === i && "bg-panel-soft")} {...point(i)}>
              <Key color={p.paint} />
              <span lang={langOf(p.name)} className="min-w-0 flex-1 wrap-anywhere">{p.name}</span>
              <span className="text-ink-soft tabular-nums">{format(p.value)}</span>
              <b className="min-w-11 text-right tabular-nums">{percent[i]}%</b>
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}
