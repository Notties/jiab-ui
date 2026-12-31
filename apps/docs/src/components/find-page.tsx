"use client";
import { CloseIcon, cn, EmptyState, IconButton, SearchIcon, TextInput, useSound } from "@jiab-ui/react";
import { SearchColorIcon } from "@jiab-ui/react/icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { searchPages } from "@/docs/site";
import { PartIcon } from "./part-icon";

const key = "inline-grid min-w-6.5 place-items-center rounded-lg border-2 border-outline bg-paper px-1.5 text-note leading-5.5 font-bold text-ink";

/** Finds a page from anywhere: press the field on top, `/`, or Ctrl K. `tight` is for a header with one more button in it. */
export function FindPage({ tight }: { tight?: boolean }) {
  const here = usePathname();
  const router = useRouter();
  const play = useSound();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [at, setAt] = useState(0);
  const found = searchPages(text);

  const show = () => {
    if (dialog.current?.open) return;
    dialog.current?.showModal();
    setOpen(true);
    play("open");
  };
  const hide = () => dialog.current?.close();

  useEffect(() => {
    const press = (event: globalThis.KeyboardEvent) => {
      const typing = (event.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]");
      const wanted = (event.key === "/" && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) || (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey));
      // something else is open on top of the page. A toast is a dialog too, but it does not take over
      if (!wanted || document.querySelector("[role=dialog]:not([data-jiab=toast])")) return;
      event.preventDefault();
      show();
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  });

  const move = (to: number) => {
    const next = (to + found.length) % found.length;
    setAt(next);
    document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: "nearest", behavior: "instant" });
  };
  const steer = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing || !found.length) return;
    if (event.key === "ArrowDown") move(at + 1);
    else if (event.key === "ArrowUp") move(at - 1);
    else if (event.key === "Enter") {
      router.push(found[at]!.page.href);
      hide();
    } else return;
    event.preventDefault();
  };

  return (
    <>
      <button type="button" onClick={show} aria-keyshortcuts="/ Control+K" className={cn("hidden h-12 flex-none cursor-pointer items-center gap-2.5 rounded-2xl outlined bg-paper pr-2.5 pl-3.5 text-body font-semibold text-ink-soft hover:text-ink focus-visible:focus-ring lg:flex xl:w-64 moving:gentle", tight ? "w-37" : "w-46")}>
        <SearchIcon className="size-5.5 flex-none text-accent" />
        <span className="flex-1 text-left whitespace-nowrap">Find a page</span>
        <kbd aria-hidden="true" className={cn(key, tight && "hidden xl:inline-grid")}>/</kbd>
      </button>
      <IconButton size="sm" label="Find a page" icon={<SearchIcon />} sound={false} className="lg:hidden" onClick={show} />
      <dialog
        ref={dialog}
        data-find-page=""
        aria-label="Find a page"
        onClick={(event) => event.target === dialog.current && hide()}
        onClose={() => {
          setOpen(false);
          setText("");
          setAt(0);
          play("close");
        }}
        className="surface-panel raised mx-auto mt-3 mb-auto max-h-[min(38rem,calc(100dvh-1.5rem))] w-[min(40rem,calc(100%-1.5rem))] flex-col overflow-hidden rounded-[1.625rem] p-0 backdrop:bg-night/60 open:flex sm:mt-[10dvh] sm:max-h-[min(38rem,80dvh)] moving:open:animate-pop"
      >
        {open && (
          <>
            <div className="flex flex-none items-center gap-2.5 p-3 pb-2.5 sm:p-4 sm:pb-3">
              <TextInput
                autoFocus
                className="min-w-0 flex-1 gap-0"
                // the box is the whole dialog, so its name is only read out and the close button stays beside it
                label={<span className="sr-only">Find a page</span>}
                placeholder="Find a page, such as Button"
                icon={<SearchIcon />}
                value={text}
                onValueChange={(value) => {
                  setText(value);
                  setAt(0);
                  dialog.current?.querySelector("[role=listbox]")?.scrollTo({ top: 0, behavior: "instant" });
                }}
                onKeyDown={steer}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="go"
                role="combobox"
                aria-expanded={found.length > 0}
                aria-controls={`${id}-list`}
                aria-autocomplete="list"
                aria-activedescendant={found.length ? `${id}-${at}` : undefined}
              />
              <IconButton size="sm" label="Close" icon={<CloseIcon />} sound={false} onClick={hide} />
            </div>
            <p role="status" className="sr-only">{text.trim() ? `${found.length} ${found.length === 1 ? "page" : "pages"}` : ""}</p>
            <div id={`${id}-list`} role="listbox" aria-label="Pages" className="grid min-h-0 flex-1 grid-cols-1 content-start gap-1 overflow-y-auto overscroll-contain px-3 pt-0.5 pb-3 [scrollbar-color:var(--jiab-panel-deep)_transparent] [scrollbar-width:thin] sm:px-4">
              {found.map(({ page, part }, i) => (
                <Link
                  key={page.href}
                  id={`${id}-${i}`}
                  href={page.href}
                  prefetch={false}
                  role="option"
                  aria-selected={i === at}
                  tabIndex={-1}
                  onClick={hide}
                  onMouseMove={() => i !== at && setAt(i)}
                  className="flex min-h-15 scroll-my-2 items-center gap-3 rounded-2xl border-3 border-transparent px-2.5 py-1.5 aria-selected:picked forced-colors:not-aria-selected:border-[Canvas] moving:gentle"
                >
                  <PartIcon id={part.id} className="size-9 flex-none" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-lead leading-snug font-bold"><Marked text={page.title} find={text} /></span>
                    <span className="line-clamp-2 text-body text-ink-soft sm:line-clamp-1">{page.text}</span>
                  </span>
                  <span className="flex-none text-note font-semibold text-ink-soft max-sm:sr-only">{page.href === here ? "You are here" : part.title === page.title ? "" : part.title}</span>
                </Link>
              ))}
            </div>
            {found.length === 0 && <EmptyState as="p" art={<SearchColorIcon />} title={`Nothing called "${text.trim()}"`} className="mx-3 mb-4 sm:mx-4">Try a shorter word, such as list or color.</EmptyState>}
            <p aria-hidden="true" className="hidden flex-none items-center gap-5 border-t-3 border-panel-soft px-5 py-3 text-note font-semibold text-ink-soft lg:flex">
              <span className="flex items-center gap-1.5"><kbd className={key}>↑</kbd><kbd className={key}>↓</kbd> Choose</span>
              <span className="flex items-center gap-1.5"><kbd className={key}>Enter</kbd> Open</span>
              <span className="flex items-center gap-1.5"><kbd className={key}>Esc</kbd> Close</span>
            </p>
          </>
        )}
      </dialog>
    </>
  );
}

/** The part of a title that matches what was typed. */
function Marked({ text, find }: { text: string; find: string }) {
  const word = find.trim().split(/\s+/)[0]!.toLowerCase();
  const start = word ? text.toLowerCase().indexOf(word) : -1;
  if (start < 0) return text;
  const end = start + word.length;
  return <>{text.slice(0, start)}<mark className="bg-transparent text-accent forced-colors:bg-[Mark] forced-colors:text-[MarkText] underline decoration-3 underline-offset-3">{text.slice(start, end)}</mark>{text.slice(end)}</>;
}
