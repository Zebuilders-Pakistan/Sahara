
import { describe, expect, it } from "vitest";
import { starterCards } from "@/data/starterCards";
import { parseCommand } from "./commands";

describe("parseCommand", () => {
  it("recognises emergency in English and Urdu", () => {
    expect(parseCommand("emergency", starterCards)).toEqual({
      type: "emergency",
    });
    expect(parseCommand("ایمرجنسی", starterCards)).toEqual({
      type: "emergency",
    });
  });

  it("recognises Urdu repeat command", () => {
    expect(parseCommand("دوبارہ", starterCards)).toEqual({
      type: "repeat",
    });
  });

  it("recognises Urdu clear command", () => {
    expect(parseCommand("سب صاف", starterCards)).toEqual({
      type: "clear",
    });
  });

  it("recognises Urdu undo command", () => {
    expect(parseCommand("واپس", starterCards)).toEqual({
      type: "back",
    });
  });

  it("recognises Urdu speak command", () => {
    expect(parseCommand("بولیں", starterCards)).toEqual({
      type: "speak",
    });
  });

  it("turns a phrase into cards", () => {
    const cmd = parseCommand("I need water", starterCards);
    expect(cmd?.type).toBe("phrase");

    if (cmd?.type === "phrase") {
      expect(cmd.cards.map((c) => c.id)).toEqual(["i", "need", "water"]);
    }
  });

  it("ignores unknown speech", () => {
    expect(parseCommand("blah", starterCards)).toBeNull();
  });
});
