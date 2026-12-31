import type { Metadata } from "next";
import { Art } from "@/components/art";
import { Code } from "@/components/code";
import { Doc, Prose } from "@/components/doc";
import { MadeOf } from "@/components/made-of";
import { PageFrame } from "@/components/page-frame";
import { demoCode } from "@/docs/read-demo";
import { pageAt } from "@/docs/site";

const href = "/examples/sign-in";
export const metadata: Metadata = { title: "Sign in page", description: pageAt(href).page.text };

export default function SignInPage() {
  return (
    <Doc
      wide
      href={href}
      art={<Art name="egg-whole" eager />}
      sections={[
        { id: "try", title: "Try it", children: <PageFrame src="/screens/sign-in" title="Sign in page" /> },
        {
          id: "how",
          title: "Good to know",
          children: (
            <Prose>
              <ul>
                <li><b>The chick looks away</b> while you type your password. Press the eye, and it peeks.</li>
                <li><b>Nothing is wrong too early.</b> A field says so after you leave it, or when you send. Then you land in the first one that needs you.</li>
                <li><b>Forgot it?</b> One link by email replaces a whole page about new passwords.</li>
                <li><b>Nothing is sent</b> from this example. Ask your server where the code says so.</li>
              </ul>
            </Prose>
          ),
        },
        { id: "made-of", title: "Made of", children: <MadeOf slugs={["scene", "speech-bubble", "tabs", "text-input", "button"]} /> },
        { id: "code", title: "Code", text: "One file. Copy it, and put your own pictures and words in.", children: <Code title="sign-in.tsx" code={demoCode("sign-in", "SignIn")} /> },
      ]}
    />
  );
}
