import { describe, expect, it } from "vitest";
import { isSameOriginRequest } from "./origin";

describe("same-origin request check", () => {
  it("accepts only an Origin that names the request host", () => {
    expect(isSameOriginRequest(new Headers({ host: "shop.example", origin: "https://shop.example" }))).toBe(true);
    expect(isSameOriginRequest(new Headers({ host: "internal:3000", "x-forwarded-host": "shop.example", origin: "https://shop.example" }))).toBe(true);
    expect(isSameOriginRequest(new Headers({ host: "shop.example" }))).toBe(false);
    expect(isSameOriginRequest(new Headers({ host: "shop.example", origin: "https://elsewhere.example" }))).toBe(false);
    expect(isSameOriginRequest(new Headers({ host: "shop.example", origin: "null" }))).toBe(false);
  });
});
