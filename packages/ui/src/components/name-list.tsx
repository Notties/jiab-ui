"use client";
import { useRef, useState, type ComponentProps } from "react";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";
import { addNames, hasSeparator, splitNames } from "../lib/names";
import { useControlled } from "../lib/use-controlled";
import { useGlide } from "../lib/use-glide";
import { useSound, useTypeSound } from "../lib/sound";
import { CloseMark } from "./close-mark";
import { boxError, boxStyles, Field, placeholderStyles, useField, useRefuse, type FieldProps } from "./field";

const defaultLabels = {
  placeholder: "Type a name, or paste a list",
  more: "Add a name",
  count: (total: number) => (total === 1 ? "1 name." : `${total} names.`),
  added: (name: string, total: number) => `${name} is in. That makes ${total}.`,
  addedMany: (count: number, total: number) => `${count} names added. That makes ${total}.`,
  repeated: (name: string, added: number) => `${name} is already in.${added ? ` The other ${added} are added.` : ""}`,
  full: (left: number) => `The list is full. ${left} did not fit.`,
  removed: (name: string, total: number) => `${name} is out. ${total} left.`,
  remove: (name: string) => `Remove ${name}`,
};

export interface NameListProps extends FieldProps {
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (names: readonly string[]) => void;
  /** Most names. */
  max?: number;
  /** Longest name, in letters. Longer ones are cut. */
  maxLength?: number;
  /** Every word it shows or says, to translate it. */
  labels?: Partial<typeof defaultLabels>;
  /** Submits one field per name. */
  name?: string;
  id?: string;
  /** Anything else for the field inside. */
  inputProps?: Omit<ComponentProps<"input">, "value" | "onChange" | "id" | "className">;
  className?: string;
}

/** Add many people at once. Paste a whole column from a sheet and it splits itself. */
export function NameList({ label, hint, error, success, optional, value, defaultValue = [], onValueChange, max, maxLength = 40, labels, name, id, inputProps, className }: NameListProps) {
  const words = { ...defaultLabels, ...labels };
  const field = useField(id, { hint: true, error, success });
  const play = useSound();
  const typeSound = useTypeSound();
  const [names, setNames] = useControlled(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState<{ text: string; repeated?: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const { list: chips } = useGlide<HTMLUListElement>(names.join("\n"));
  const box = useRefuse(error);

  const add = (list: string[]) => {
    const result = addNames(names, list, { max, maxLength });
    const total = result.names.length;
    const again = result.repeated[0];
    setDraft("");
    if (result.added.length) {
      play("add", total);
      setNames(result.names);
    } else if (again || result.left) play("no");
    if (result.left) setMessage({ text: words.full(result.left) });
    else if (again) setMessage({ text: words.repeated(again, result.added.length), repeated: again });
    else if (result.added.length === 1) setMessage({ text: words.added(result.added[0]!, total) });
    else if (result.added.length) setMessage({ text: words.addedMany(result.added.length, total) });
  };
  const remove = (index: number) => {
    const gone = names[index]!;
    play("remove");
    setNames(names.filter((_, i) => i !== index));
    setMessage({ text: words.removed(gone, names.length - 1) });
    input.current?.focus({ preventScroll: true });
  };

  const note = message?.text ?? hint ?? words.count(names.length);
  return (
    <Field {...field} {...{ label, optional, success, className }} hint={note} error={error ?? (message?.repeated ? message.text : undefined)}>
      <div
        ref={box}
        data-jiab="name-list"
        className={cn(boxStyles, "flex min-h-58 cursor-text flex-wrap content-start gap-2 p-2.5 has-[input:focus-visible]:outlined-focus", error && boxError)}
        onClick={(event) => {
          if (event.target === event.currentTarget) input.current?.focus();
        }}
      >
        <ul ref={chips} className="contents">
          {names.map((person, i) => {
            const again = message?.repeated === person;
            return (
              <li key={person} className={cn("flex min-h-11 max-w-full items-center rounded-full bg-panel-soft pl-4 text-body font-semibold [--ring:var(--jiab-accent)] moving:transition-colors moving:duration-200", again && "bg-bold text-white [--ring:#fff] moving:animate-shake")}>
                {/* a cut line also cuts what stands above it, so it has room for two Thai marks */}
                <span lang={langOf(person)} className="truncate leading-relaxed">{person}</span>
                <button type="button" aria-label={words.remove(person)} className="group/x grid size-11 flex-none cursor-pointer place-items-center rounded-full [--ring-offset:-4px] focus-visible:focus-ring" onClick={() => remove(i)}>
                  <CloseMark className={again ? "bg-white/25" : undefined} />
                </button>
                {name && <input type="hidden" name={name} value={person} />}
              </li>
            );
          })}
        </ul>
        <input
          ref={input}
          id={field.inputId}
          type="text"
          autoComplete="off"
          enterKeyHint="enter"
          value={draft}
          placeholder={names.length ? words.more : words.placeholder}
          aria-invalid={field.invalid}
          aria-describedby={field.describedBy}
          className={cn("min-w-32 flex-1 bg-transparent px-2 py-1.5 text-lead leading-8 font-semibold caret-accent outline-none", placeholderStyles)}
          onChange={(event) => {
            const text = event.target.value;
            typeSound(text, draft);
            if (hasSeparator(text)) add(splitNames(text));
            else {
              setDraft(text);
              if (message?.repeated) setMessage(null);
            }
          }}
          onPaste={(event) => {
            // a one line field would glue the lines of a pasted column together
            const text = event.clipboardData.getData("text");
            if (!hasSeparator(text)) return;
            event.preventDefault();
            add(splitNames(`${draft}${text}`));
          }}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Enter" && draft.trim()) {
              event.preventDefault();
              add([draft]);
            } else if (event.key === "Backspace" && !draft && names.length) {
              event.preventDefault();
              remove(names.length - 1);
            }
          }}
          onBlur={() => draft.trim() && add([draft])}
          {...inputProps}
        />
      </div>
    </Field>
  );
}
