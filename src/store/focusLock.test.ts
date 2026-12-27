import { describe, expect, it } from "vitest";
import { isFocusRoute } from "./focusLock";

describe("Focus Mode routes", () => {
  it("allows only communication, feelings, routine and emergency screens", () => {
    expect(isFocusRoute("/board")).toBe(true);
    expect(isFocusRoute("/feelings")).toBe(true);
    expect(isFocusRoute("/routine")).toBe(true);
    expect(isFocusRoute("/emergency")).toBe(true);
    expect(isFocusRoute("/caregiver")).toBe(false);
    expect(isFocusRoute("/settings")).toBe(false);
    expect(isFocusRoute("/")).toBe(false);
  });
});
