import { describe, expect, it } from "vitest";
import { moveItem, newId } from "./list";

const list = [{ id: "a" }, { id: "b" }, { id: "c" }];

describe("moveItem", () => {
  it("moves an item up", () => {
    expect(moveItem(list, "b", -1).map((x) => x.id)).toEqual(["b", "a", "c"]);
  });
  it("moves an item down", () => {
    expect(moveItem(list, "b", 1).map((x) => x.id)).toEqual(["a", "c", "b"]);
  });
  it("does nothing at the edges or for unknown ids", () => {
    expect(moveItem(list, "a", -1)).toBe(list);
    expect(moveItem(list, "c", 1)).toBe(list);
    expect(moveItem(list, "zzz", 1)).toBe(list);
  });
  it("does not change the original list", () => {
    moveItem(list, "a", 1);
    expect(list.map((x) => x.id)).toEqual(["a", "b", "c"]);
  });
});

describe("newId", () => {
  it("uses the prefix and is unique", () => {
    const a = newId("card");
    expect(a.startsWith("card-")).toBe(true);
    expect(newId("card")).not.toBe(a);
  });
});
