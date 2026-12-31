import { describe, expect, test } from "bun:test";
import { ME } from "./cast";
import { calledUp, DEMO_SEED, giftsOf, guestWords, hostWords, isMoment, moments, openAt, reduce, rolled, stage, startShow, wonBy, type Show, type Step } from "./show";
import { drawer, gifts } from "./rules";

const press = (show: Show, instant = true) => reduce(show, { type: "press", instant });
function until(show: Show, step: Step, instant = true) {
  let now = show;
  for (let i = 0; now.step !== step; i++) {
    if (i > 200) throw new Error(`never got to ${step}`);
    now = press(now, instant);
  }
  return now;
}

describe("one evening", () => {
  test("the big button alone gets to the end, for many seeds, with or without the beats", () => {
    for (let seed = 0; seed < 200; seed++) {
      for (const instant of [true, false]) {
        const end = until(startShow(seed), "end", instant);
        expect(gifts(end.party)).toHaveLength(6);
        expect(end.party.winners).toHaveLength(2);
      }
      expect(until(startShow(seed), "end", true).party).toEqual(until(startShow(seed), "end", false).party);
    }
  });

  test("every step has words for the host and the guest", () => {
    let show = startShow(3);
    while (show.step !== "end") {
      for (const words of [hostWords(show), guestWords(show)]) {
        expect(words.title).not.toMatch(/undefined|null/);
        expect(words.text).not.toMatch(/undefined|null/);
      }
      expect(hostWords(show).button).not.toMatch(/undefined|null/);
      show = press(show, false);
    }
  });

  test("the name of the owner stays secret until the number was shown", () => {
    let show = press(until(startShow(), "called"), false);
    expect(show.step).toBe("shake");
    expect(stage(show)).toMatchObject({ number: null, owner: null });
    show = reduce(show, { type: "beat", step: "shake" });
    expect(stage(show)?.number).toMatch(/^\d\d$/);
    expect(stage(show)?.owner).toBeNull();
    show = reduce(show, { type: "beat", step: "number" });
    expect(stage(show)?.owner?.number).toBe(stage(show)!.number!);
  });

  test("a late clock changes nothing", () => {
    const show = until(startShow(), "owner");
    expect(reduce(show, { type: "beat", step: "number" })).toBe(show);
  });
});

describe("the demo seed", () => {
  test("calls you up first and lets you draw second", () => {
    const first = until(startShow(DEMO_SEED), "owner");
    expect(calledUp(first)).toBe(true);
    expect(drawer(press(first).party)).toBe(ME);
  });
  test("ends with the iPhone for you", () => expect(wonBy(until(startShow(DEMO_SEED), "end"), ME)).toBe("iPhone"));
});

describe("not here", () => {
  test("the chain goes on when the drawer or the owner is away", () => {
    for (const step of ["called", "owner"] as const) {
      const away = reduce(until(startShow(5), step), { type: "absent" });
      expect(away.step).toBe(step);
      expect(away.party.absent).toHaveLength(1);
      expect(gifts(until(away, "circle").party)).toHaveLength(6);
      expect(reduce(away, { type: "absent" }).party.absent).toHaveLength(0);
    }
  });
  test("an absent winner is drawn again and leaves the pool", () => {
    for (let seed = 0; seed < 100; seed++) {
      const won = until(startShow(seed), "won");
      const gone = rolled(won)!.id;
      const again = reduce(won, { type: "absent" });
      expect(again.step).toBe("prize");
      expect(again.party.winners).toHaveLength(0);
      expect(until(again, "end").party.winners.map((w) => w.winner)).not.toContain(gone);
    }
  });
  test("when nobody is left, the prize is skipped", () => {
    let show = until(startShow(8), "prize");
    for (let i = 0; i < 6; i++) show = reduce(until(show, "won"), { type: "absent" });
    expect(hostWords(show).button).toBe("Skip this prize");
    expect(until(show, "end").party.winners).toEqual([{ prize: "iPad", winner: null }, { prize: "iPhone", winner: null }]);
  });
});

describe("jumping to a moment", () => {
  test("every moment exists", () => {
    const steps = moments.map((m) => openAt(m.id).step);
    expect(steps).toEqual(["lobby", "lobby", "called", "owner", "circle", "prize", "won", "end"]);
    expect(isMoment("won")).toBe(true);
    expect(isMoment("nope")).toBe(false);
  });
  test("lands on your own turn, call and win", () => {
    expect(guestWords(openAt("turn")).title).toBe("Your turn");
    expect(guestWords(openAt("come-up")).title).toBe("Come up!");
    expect(guestWords(openAt("won")).title).toBe("You won!");
    expect(giftsOf(openAt("after"), ME)).toMatchObject({ from: { name: "Taro" }, to: { name: "Jaew" } });
  });
});
