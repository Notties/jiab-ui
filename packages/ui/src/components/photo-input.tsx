"use client";
import { useCallback, useRef, useState, type DragEvent, type ReactNode } from "react";
import { PictureColorIcon } from "../color-icons";
import { CloseIcon, PlusIcon } from "../icons";
import { cn } from "../lib/cn";
import { sizeOf, takePhotos, type PhotoProblem } from "../lib/photos";
import { useSound } from "../lib/sound";
import { useControlled } from "../lib/use-controlled";
import { jump } from "../lib/use-jump";
import { Field, useField, useRefuse, type FieldProps } from "./field";

export interface PhotoInputProps extends FieldProps {
  /** The pictures that are in. */
  value?: readonly File[];
  onValueChange?: (files: File[]) => void;
  /** How many pictures fit. With 1, a new picture takes the place of the old one. */
  max?: number;
  /** Largest file, in bytes. */
  maxSize?: number;
  /** The picture in the empty frame. */
  art?: ReactNode;
  /** Words on the control, to translate them. */
  labels?: Partial<typeof defaultLabels>;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

const defaultLabels = {
  add: "Add a picture",
  more: "Add one more",
  change: "Press or drop to change it",
  drop: "Press here, or drop it",
  remove: (name: string) => `Remove ${name}`,
  type: (name: string) => `${name} is not a picture.`,
  size: (name: string, size: string) => `${name} is larger than ${size}.`,
  count: (max: number) => `There is only room for ${max}.`,
};

/** Pictures from a phone or a computer. They hang here like photos on a wall until the form is sent. */
export function PhotoInput({ label, hint, error, success, optional, value, onValueChange, max = 1, maxSize, art = <PictureColorIcon look="sticker" />, labels, name, id, disabled, required, className }: PhotoInputProps) {
  const [problem, setProblem] = useState<ReactNode>(null);
  const wrong = problem ?? error;
  const field = useField(id, { hint, error: wrong, success });
  const words = { ...defaultLabels, ...labels };
  const play = useSound();
  const [files, setFiles] = useControlled<readonly File[]>(value, [], onValueChange as (files: readonly File[]) => void);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const wall = useRefuse(wrong);
  const full = files.length >= max;
  const say: Record<PhotoProblem, (file: string) => string> = { type: words.type, size: (file) => words.size(file, sizeOf(maxSize ?? 0)), count: () => words.count(max) };

  const put = (next: readonly File[]) => {
    setFiles([...next]);
    // the browser sends what is in the input, so it holds the same files
    const bag = new DataTransfer();
    for (const file of next) bag.items.add(file);
    if (input.current) input.current.files = bag.files;
  };
  const add = (more: readonly File[]) => {
    const { files: next, problem: why } = takePhotos(files, more, { max, maxSize });
    setProblem(why ? say[why.kind](why.name) : null);
    if (next.length > files.length || (max === 1 && next[0] !== files[0])) play("snap");
    put(next);
  };
  const drag = (on: boolean) => (event: DragEvent) => {
    event.preventDefault();
    if (on !== over && !disabled) setOver(on);
  };

  return (
    <Field {...field} {...{ label, hint, success, optional, required, className }} error={wrong}>
      <div ref={wall} data-jiab="photo-input" className={cn("grid gap-3", max > 1 && "grid-cols-[repeat(auto-fill,minmax(8rem,1fr))]")}>
        {max > 1 && files.map((file, i) => (
          <Photo key={`${file.name}${file.lastModified}${file.size}`} file={file} className={cn("aspect-square", i % 2 ? "rotate-1" : "-rotate-1.5")} remove={disabled ? undefined : words.remove(file.name)} onRemove={() => {
            play("remove");
            setProblem(null);
            put(files.filter((f) => f !== file));
          }} />
        ))}
        <div
          className={cn(
            "group/drop relative grid min-h-44 cursor-pointer place-items-center rounded-[1.375rem] text-center has-focus-visible:focus-ring",
            max > 1 && files.length > 0 && "aspect-square min-h-0",
            full && max > 1 && "hidden",
            disabled && "cursor-default opacity-60",
          )}
          onDragEnter={drag(true)}
          onDragOver={drag(true)}
          onDragLeave={drag(false)}
          onDrop={(event) => {
            drag(false)(event);
            if (!disabled) add([...event.dataTransfer.files]);
          }}
        >
          {max === 1 && files[0] ? (
            <Photo file={files[0]} className="pointer-events-none z-1 my-2 -rotate-1 [&_button]:pointer-events-auto" fit note={words.change} remove={disabled ? undefined : words.remove(files[0].name)} onRemove={() => {
              play("remove");
              setProblem(null);
              put([]);
              input.current?.focus();
            }} />
          ) : (
            <span className={cn("grid size-full place-content-center justify-items-center gap-1 rounded-[1.375rem] slot p-4 moving:gentle group-hover/drop:bg-panel-soft", over && "border-main bg-panel-soft", wrong && "border-error")}>
              {files.length ? (
                <span className="grid size-11 place-items-center rounded-full bg-main text-on-main [&>svg]:size-6"><PlusIcon /></span>
              ) : (
                <span className={cn("[&>svg]:size-18 moving:gentle moving:group-hover/drop:-rotate-6", over && "scale-115 -rotate-6 moving:springing")}>{art}</span>
              )}
              <b className="text-lead">{files.length ? words.more : words.add}</b>
              {!files.length && <span className="text-body text-ink-soft">{words.drop}</span>}
            </span>
          )}
          {/* the real control lies over the frame, so a press, Space and a drop all work */}
          <input
            ref={input}
            id={field.inputId}
            type="file"
            accept="image/*"
            multiple={max > 1}
            name={name}
            disabled={disabled}
            required={required}
            aria-describedby={field.describedBy}
            aria-invalid={field.invalid}
            className="absolute inset-0 size-full cursor-[inherit] text-[0px] opacity-0"
            onChange={(event) => {
              const more = [...(event.target.files ?? [])];
              // closing the window without a picture keeps what was there
              if (more.length) add(more);
              else put(files);
            }}
          />
        </div>
      </div>
    </Field>
  );
}

const develop: Keyframe[] = [{ scale: 0.7, rotate: "-8deg", opacity: 0 }, { scale: 1.05, rotate: "2deg", opacity: 1, offset: 0.6 }, {}];

/** A print with a white edge. `fit` shows all of the picture, otherwise it fills a square. */
function Photo({ file, note, fit, remove, onRemove, className }: { file: File; note?: string; fit?: boolean; remove?: string; onRemove?: () => void; className?: string }) {
  const picture = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img) return;
      const url = URL.createObjectURL(file);
      img.src = url;
      jump(img.closest("[data-photo]"), develop, 420);
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );
  return (
    <span data-photo="" className={cn("relative grid grid-rows-[minmax(0,1fr)_auto] max-w-full rounded-xl border-3 border-edge bg-white p-1.5 pb-2 text-dark shadow-[0_4px_0_var(--jiab-lip),0_10px_20px_rgb(18_15_38/0.18)]", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- it only exists in this browser */}
      <img ref={picture} alt={file.name} className={cn("rounded-lg", fit ? "mx-auto max-h-60 min-h-24 max-w-full" : "size-full min-h-0 object-cover")} />
      <span aria-hidden="true" className="mt-1.5 truncate px-1 text-center text-note leading-5 font-semibold">{note ?? file.name}</span>
      {remove && onRemove && <Remove label={remove} onClick={onRemove} />}
    </span>
  );
}

const Remove = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button type="button" aria-label={label} onClick={onClick} className="absolute -top-3 -right-3 z-1 grid size-11 cursor-pointer place-items-center rounded-full key springy lively bg-paper text-error focus-visible:focus-ring [&>svg]:size-5">
    <CloseIcon />
  </button>
);
