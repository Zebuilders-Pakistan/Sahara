import { describe, expect, it } from "vitest";
import { starterCards } from "@/data/starterCards";
import { parseCommand } from "./commands";

describe("parseCommand", () => {
  it("recognises emergency", () => {
    expect(parseCommand("emergency", starterCards)).toEqual({ type: "emergency" });
  });
  it("turns a phrase into cards", () => {
    const cmd = parseCommand("I need water", starterCards);
    expect(cmd?.type).toBe("phrase");
    if (cmd?.type === "phrase") expect(cmd.cards.map((c) => c.id)).toEqual(["i", "need", "water"]);
  });
  it("ignores unknown speech", () => {
    expect(parseCommand("blah", starterCards)).toBeNull();
  });
});
