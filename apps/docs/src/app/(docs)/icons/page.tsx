import { GiftColorIcon } from "@jiab-ui/react/icons";
import type { Metadata } from "next";
import { C, Code } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { Example } from "@/components/example";
import { ButtonsDemo, LooksDemo, PickerDemo, PicturesDemo, SizesDemo, ThemeToneDemo, TonesDemo } from "@/demos/icons";
import { pageAt } from "@/docs/site";

export const metadata: Metadata = { title: "Color icons", description: pageAt("/icons").page.text };

export default function IconsPage() {
  return (
    <Doc
      href="/icons"
      art={<GiftColorIcon look="sticker" />}
      sections={[
        { id: "all", title: "All icons", text: "Press one to copy its code. The look and the color you choose are copied too.", children: <Example stack><PickerDemo /></Example> },
        {
          id: "use",
          title: "Use one",
          children: (
            <>
              <Code code={`import { HeartColorIcon } from "@jiab-ui/react/icons";

<HeartColorIcon className="size-12" />

// on its own, without text next to it
<HeartColorIcon label="Saved" />`} />
              <Prose><p>An icon next to text stays silent for screen readers. Give it a <C>label</C> when it stands alone.</p></Prose>
            </>
          ),
        },
        {
          id: "looks",
          title: "Looks",
          text: "Line for most places, sticker on pictures and dark colors, plain where it should be quiet.",
          children: <Example code={`<GiftColorIcon />
<GiftColorIcon look="sticker" />
<GiftColorIcon look="plain" />`}><LooksDemo /></Example>,
        },
        {
          id: "colors",
          title: "Colors",
          text: "The main color can change. The outline always takes the ink of the theme.",
          children: (
            <>
              <Example code={`<HeartColorIcon tone="blue" />`}><TonesDemo /></Example>
              <Example code={`// follows the theme
<BagColorIcon tone="main" />`}><ThemeToneDemo /></Example>
            </>
          ),
        },
        {
          id: "sizes",
          title: "Sizes",
          text: "Made for 24 px and up. Below that, use the line icons.",
          children: <Example code={`<BellColorIcon className="size-8" />
<BellColorIcon width={72} height={72} />`} className="items-end"><SizesDemo /></Example>,
        },
        {
          id: "together",
          title: "In components",
          text: "Put them wherever a component takes an icon or a picture. It picks the size.",
          children: (
            <>
              <Example code={`<Button icon={<GiftColorIcon look="sticker" />}>Wrap a gift</Button>
<IconButton label="Messages" count={3} icon={<MailColorIcon />} />
<Tag variant="coin" icon={<CrownColorIcon />}>Winner</Tag>`}><ButtonsDemo /></Example>
              <Example stack code={`<Banner title="Your order is on its way" art={<TruckColorIcon />} />
<CardArt color="coin"><KittyColorIcon look="sticker" /></CardArt>`}><PicturesDemo /></Example>
            </>
          ),
        },
      ]}
    />
  );
}
