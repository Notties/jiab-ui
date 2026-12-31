"use client";
import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import type { ComponentProps, ReactNode } from "react";
import { ChevronDownIcon } from "../icons";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";

export interface AccordionProps extends Omit<ComponentProps<typeof BaseAccordion.Root>, "className"> {
  className?: string;
}

/** Questions that open one by one. Add `multiple` to keep several open. */
export function Accordion({ className, ...props }: AccordionProps) {
  return <BaseAccordion.Root className={cn("grid w-full gap-3.5", className)} {...props} />;
}

export interface AccordionItemProps extends Omit<ComponentProps<typeof BaseAccordion.Item>, "className" | "title"> {
  /** The question. */
  title: ReactNode;
  /** Small picture before it. */
  icon?: ReactNode;
  /** Heading level, so it fits the page around it. */
  as?: "h2" | "h3" | "h4";
  className?: string;
}

export function AccordionItem({ title, icon, as: As = "h3", className, children, ...props }: AccordionItemProps) {
  const play = useSound();
  return (
    <BaseAccordion.Item data-jiab="accordion-item" className={cn("surface-paper key springy-holder rounded-[1.375rem]", className)} {...props}>
      <BaseAccordion.Header render={<As />}>
        <BaseAccordion.Trigger
          data-press=""
          onClick={(event) => play(event.currentTarget.getAttribute("aria-expanded") === "true" ? "fold" : "unfold")}
          className="group relative flex min-h-15 w-full cursor-pointer items-center gap-3 rounded-[1.2rem] py-2 pr-2.5 pl-4.5 text-left text-label font-bold key-area focus-visible:focus-ring data-disabled:cursor-default data-disabled:text-ink-soft"
        >
          {icon && (
            <span className="grid size-9 flex-none place-items-center [&>img]:w-full [&>svg]:size-6 color-icon:size-9 group-data-panel-open:-rotate-8 group-data-panel-open:scale-118 moving:gentle moving:group-hover:not-group-data-panel-open:-rotate-8 moving:group-data-panel-open:springing">{icon}</span>
          )}
          <span className="min-w-0 flex-1 text-pretty">{title}</span>
          {/* a small round key that turns over and lights up */}
          <span className="grid size-10 flex-none place-items-center rounded-full bg-panel-soft text-accent group-data-panel-open:rotate-180 group-data-panel-open:bg-main group-data-panel-open:text-on-main moving:gentle moving:group-hover:not-group-data-panel-open:translate-y-0.75 moving:group-data-panel-open:springing">
            <ChevronDownIcon className="size-5.5" />
          </span>
        </BaseAccordion.Trigger>
      </BaseAccordion.Header>
      <BaseAccordion.Panel className="group/panel h-(--accordion-panel-height) overflow-hidden data-ending-style:h-0 data-starting-style:h-0 moving:transition-[height] moving:duration-320 moving:ease-glide moving:data-ending-style:duration-200 moving:data-ending-style:ease-out">
        {/* the answer drops in from under the question */}
        <div className="px-4.5 pt-1 pb-4.5 text-lead text-pretty moving:transition-[translate,opacity] moving:duration-320 moving:ease-out moving:group-data-ending-style/panel:-translate-y-4 moving:group-data-ending-style/panel:opacity-0 moving:group-data-starting-style/panel:-translate-y-4 moving:group-data-starting-style/panel:opacity-0">{children}</div>
      </BaseAccordion.Panel>
    </BaseAccordion.Item>
  );
}
