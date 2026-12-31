import { Button, HeartIcon, IconButton, StarIcon, Tag } from "@jiab-ui/react";
import { BellColorIcon } from "@jiab-ui/react/icons";
import Link from "next/link";
import { C } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { Example } from "@/components/example";
import { LineIcons } from "@/components/line-icons";
import { pageMeta } from "@/docs/seo";

const href = "/icons/line";
export const metadata = pageMeta(href);

export default function LineIconsPage() {
  return (
    <Doc
      href={href}
      art={<BellColorIcon look="sticker" />}
      sections={[
        { id: "all", title: "All icons", text: "Press one to copy its code.", children: <Example stack><LineIcons /></Example> },
        {
          id: "use",
          title: "Use one",
          text: "They take the color of the text and the size of the font, unless you say otherwise.",
          children: (
            <>
              <Example code={`import { HeartIcon } from "@jiab-ui/react";

<HeartIcon className="size-6" />
<Button icon={<HeartIcon />}>Save</Button>
<IconButton label="Save" icon={<HeartIcon />} />
<Tag icon={<StarIcon />}>New</Tag>`}>
                <HeartIcon className="size-6" />
                <Button icon={<HeartIcon />}>Save</Button>
                <IconButton label="Save" icon={<HeartIcon />} />
                <Tag icon={<StarIcon />}>New</Tag>
              </Example>
              <Prose><p>They are always silent for screen readers, so the button or the text next to them needs a name. For something bigger and happier, use a <Link href="/icons">color icon</Link>, such as <C>HeartColorIcon</C>.</p></Prose>
            </>
          ),
        },
      ]}
    />
  );
}
