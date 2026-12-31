"use client";
import { Accordion, AccordionItem } from "@jiab-ui/react";
import { Art } from "@/components/art";

export function Basic() {
  return (
    <Accordion defaultValue={["ship"]}>
      <AccordionItem value="ship" title="When does my box arrive?">In one or two days. You get a message when it leaves the farm.</AccordionItem>
      <AccordionItem value="ripe" title="What if a mango is not ripe?">Leave it next to a banana for a day. Still hard? We send you a new one.</AccordionItem>
      <AccordionItem value="gift" title="Can you wrap it as a gift?" icon={<Art name="gift" />}>Yes, for free. Write your card when you pay.</AccordionItem>
    </Accordion>
  );
}
