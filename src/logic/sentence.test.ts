import { describe, expect, it } from "vitest";
import { starterCards } from "@/data/starterCards";
import { compose } from "./sentence";

const pick = (...ids: string[]) => ids.map((id) => starterCards.find((c) => c.id === id)!);

describe("compose", () => {
  it("builds an English sentence", () => {
    expect(compose(pick("i", "want", "water"), "en")).toBe("I want water");
  });
  it("adds 'to' before an action after want", () => {
    expect(compose(pick("i", "want", "go", "home"), "en")).toBe("I want to go home");
  });
  it("orders Urdu as subject, object, action, verb with dative subject", () => {
    expect(compose(pick("i", "want", "water"), "ur")).toBe("مجھے پانی چاہیے");
  });
  it("speaks a standalone feeling as a full sentence", () => {
    expect(compose(pick("sad"), "en")).toBe("I am feeling sad");
    expect(compose(pick("sad"), "ur")).toBe("میں اداس ہوں");
  });
  it("returns empty text for no cards", () => {
    expect(compose([], "en")).toBe("");
  });
});
