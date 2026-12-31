import { soundGroups, type SoundGroup } from "@jiab-ui/react";
import type { Metadata } from "next";
import { Art } from "@/components/art";
import { C, Code } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { Example } from "@/components/example";
import { SoundBoard, SoundSwitch } from "@/components/sound-board";
import { pageAt } from "@/docs/site";
import { soundGroupTitles } from "@/docs/sounds";

const href = "/docs/sound";
export const metadata: Metadata = { title: "Sound", description: pageAt(href).page.text };

export default function SoundPage() {
  return (
    <Doc
      href={href}
      art={<Art name="duck" eager />}
      sections={[
        {
          id: "on",
          title: "Turn it on",
          text: "Sound is off by default. Keep the choice in your own state and give people a switch.",
          children: <><Example><SoundSwitch /></Example><Code code={`const [sound, setSound] = useState(false);

<JiabProvider sound={sound}>
  <Switch label="Sound" checked={sound} onCheckedChange={setSound} />
</JiabProvider>`} /></>,
        },
        {
          id: "components",
          title: "What plays by itself",
          children: (
            <Prose>
              <p>With sound on, the components play their own sounds. Press any sound below to hear it: the line under its name says where it is used.</p>
              <ul>
                <li>Pointing, reading and waiting are always silent.</li>
                <li>Nothing plays before the first press on the page.</li>
                <li>The same news twice at once is heard once, so a form with three errors says no one time.</li>
                <li>There are no audio files to load. Presses are tiny recordings, the rest is made in the browser.</li>
              </ul>
            </Prose>
          ),
        },
        ...(Object.keys(soundGroups) as SoundGroup[]).map((group) => ({ id: group, ...soundGroupTitles[group], children: <SoundBoard group={group} /> })),
        {
          id: "own",
          title: "Play one yourself",
          children: (
            <>
              <Code code={`import { useSound } from "@jiab-ui/react";

const play = useSound();

play("reward");
play("pick", 3); // the second value moves up the scale`} />
              <Prose><p>A Button plays <C>tap</C> by itself. Pass another name to <C>sound</C>, or <C>{"sound={false}"}</C> when something else makes the sound, such as a dialog that opens. <C>soundNames</C> is a list of all names, and <C>soundGroups</C> has them sorted like on this page.</p></Prose>
            </>
          ),
        },
      ]}
    />
  );
}
