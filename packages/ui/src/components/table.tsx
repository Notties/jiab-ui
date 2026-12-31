"use client";
import { useId, useState, type ReactNode } from "react";
import { ChevronDownIcon, SortIcon } from "../icons";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { useSound } from "../lib/sound";
import { sortRows, type SortValue } from "../lib/sort";
import { useGlide } from "../lib/use-glide";
import { useMarker } from "../lib/use-marker";
import { rowArt as artStyles } from "./list";

export interface TableColumn<T> {
  /** Name of the field in a row. */
  key: string;
  /** Shown on top of the column. */
  title: string;
  /** What the cell shows. By default the value of `row[key]`. */
  cell?: (row: T) => ReactNode;
  /** Lets people sort by this column. `true` uses `row[key]`. */
  sort?: true | ((row: T) => SortValue);
  /** Use "end" for numbers. */
  align?: "start" | "end";
}

export interface TableProps<T> {
  /** Says what the table is about. Written on the awning, or only read out with `captionHidden`. */
  caption: string;
  /** Only reads the caption out, and takes the awning down. */
  captionHidden?: boolean;
  /** Picture before the caption. */
  art?: ReactNode;
  /** Something small at the other end of the awning, such as a Tag or a button. */
  end?: ReactNode;
  /** The first column names the row. */
  columns: readonly TableColumn<T>[];
  /** The things to compare. */
  rows: readonly T[];
  /** Something that is different for every row, such as its id. */
  rowKey: (row: T) => string | number;
  /** Picture before the name of a row: an icon, a small drawing or an Avatar. */
  rowArt?: (row: T) => ReactNode;
  /** The column it is sorted by at the start. */
  defaultSort?: { key: string; down?: boolean };
  /** Shown when there are no rows, such as an EmptyState. */
  empty?: ReactNode;
  className?: string;
}

const valueOf = (row: unknown, key: string) => (row as Record<string, unknown>)[key];

/** One rounded plate behind a whole row. It hangs on the first cell, because cells with a color of their own show seams between them. */
const plate = "before:absolute before:inset-0 before:-z-1 before:rounded-2xl";

/** Things to compare, side by side, on a small market stall. Wider than the screen? The rows scroll inside their own frame. */
export function Table<T>({ caption, captionHidden, art, end, columns, rows, rowKey, rowArt, defaultSort, empty, className }: TableProps<T>) {
  const id = useId();
  const play = useSound();
  const [sorted, setSorted] = useState(defaultSort);
  const by = columns.find((c) => c.key === sorted?.key)?.sort;
  const shown = sorted && by ? sortRows(rows, by === true ? (row) => valueOf(row, sorted.key) as SortValue : by, sorted.down) : rows;
  const { list: body } = useGlide<HTMLTableSectionElement>(shown.map(rowKey).join("\n"));
  const box = useMarker<HTMLDivElement>(by && sorted?.key, "[aria-sort] > button");
  const side = (column: TableColumn<T>) => (column.align === "end" ? "text-right" : "text-left");
  return (
    <div data-jiab="table" className={cn("w-full min-w-0 forced-colors:border-0", className)}>
      {captionHidden ? (
        <span id={id} hidden>{caption}</span>
      ) : (
        <div className="relative z-1 lifted [--lip:var(--jiab-main-lip)]">
          <div className="flex min-h-19 items-center gap-3 rounded-t-[1.375rem] px-5 pt-2 pb-6 surface-bold pattern-stripes scalloped">
            {art && <span aria-hidden="true" className="-my-1 flex-none [&>img]:w-11 [&>svg]:size-7 color-icon:size-11">{art}</span>}
            <span id={id} lang={langOf(caption)} className="min-w-0 flex-1 text-label leading-snug font-bold">{caption}</span>
            {end && <span className="flex flex-none items-center gap-2">{end}</span>}
          </div>
        </div>
      )}
      {/* the counter stands a little back under the awning */}
      <div className={cn("raised surface-paper", captionHidden ? "rounded-[1.625rem]" : "mx-2 -mt-6 rounded-b-[1.625rem] pt-6")}>
        <div role="region" aria-labelledby={id} tabIndex={0} className="overflow-x-auto rounded-[1.45rem] p-2 focus-visible:focus-ring">
          <div ref={box} className="relative isolate w-fit min-w-full">
            <table aria-labelledby={id} className="w-full border-separate border-spacing-x-0 border-spacing-y-1.5 text-body">
              <thead>
                <tr className="relative">
                  {columns.map((column, i) => {
                    const active = sorted?.key === column.key;
                    return (
                      <th
                        key={column.key}
                        scope="col"
                        aria-sort={column.sort && active ? (sorted.down ? "descending" : "ascending") : undefined}
                        className={cn("h-13 font-bold whitespace-nowrap text-ink-soft", side(column), column.sort ? "px-1 pt-1 pb-1.75" : "px-3.5 pb-0.75", i === 0 && [plate, "before:bg-panel-soft"])}
                      >
                        {column.sort ? (
                          <button
                            type="button"
                            onClick={() => {
                              play("sort", active && !sorted.down ? 1 : 0);
                              setSorted({ key: column.key, down: active && !sorted.down });
                            }}
                            className={cn(
                              "group/sort inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl px-2.5 hover:text-ink focus-visible:focus-ring [--ring-offset:-3px] moving:gentle",
                              column.align === "end" && "flex-row-reverse",
                              active && "text-ink",
                            )}
                          >
                            {column.title}
                            <span
                              className={cn(
                                "grid size-6.5 flex-none place-items-center rounded-full [&>svg]:size-4.5",
                                column.align === "end" ? "-ml-1" : "-mr-1",
                                active ? "bg-main text-on-main forced-colors:text-[Highlight] moving:springing" : "group-hover/sort:bg-panel-deep forced-colors:text-[CanvasText] moving:gentle",
                                active && !sorted.down && "rotate-180",
                              )}
                            >
                              {active ? <ChevronDownIcon /> : <SortIcon />}
                            </span>
                          </button>
                        ) : (
                          column.title
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              {/* sorted another way, the rows glide past each other */}
              <tbody ref={body}>
                {shown.map((row) => (
                  <tr key={rowKey(row)} className="group/line relative isolate">
                    {columns.map((column, i) => {
                      const content = column.cell ? column.cell(row) : (valueOf(row, column.key) as ReactNode);
                      const style = cn("h-14 px-3.5 py-2", side(column), column.align === "end" && "tabular-nums");
                      if (i > 0) return <td key={column.key} className={style}>{content}</td>;
                      return (
                        <th key={column.key} scope="row" className={cn(style, "font-bold", rowArt && "pl-2", plate, "before:bg-panel before:shadow-[0_2px_0_var(--jiab-panel-deep)] group-hover/line:before:bg-panel-soft moving:before:transition-colors moving:before:duration-150")}>
                          {rowArt ? (
                            <span className="flex items-center gap-3">
                              <span aria-hidden="true" className={cn(artStyles, "size-11 bg-paper color-icon:size-9 [&>[data-jiab=avatar]]:size-11 [&>img]:w-9 moving:*:gentle moving:group-hover/line:*:-rotate-8 moving:group-hover/line:*:scale-112")}>{rowArt(row)}</span>
                              <span className="min-w-0">{content}</span>
                            </span>
                          ) : (
                            content
                          )}
                        </th>
                      );
                    })}
                  </tr>
                ))}
                {rows.length === 0 && empty && (
                  <tr>
                    <td colSpan={columns.length} className="p-4">{empty}</td>
                  </tr>
                )}
              </tbody>
            </table>
            {/* one key for all titles: it slides to the one the rows are sorted by */}
            <span aria-hidden="true" className="-z-1 rounded-xl border-3 picked glider forced-colors:hidden" />
          </div>
        </div>
      </div>
    </div>
  );
}
