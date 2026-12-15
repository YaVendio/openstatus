import { customDomainSchema } from "@openstatus/db/src/schema";
import { expect } from "@std/expect";
import { describe, test } from "@std/testing/bdd";

describe("customDomainSchema", () => {
  for (const domain of [
    "",
    "status.example.com",
    "Status.Example.COM",
    "my-status.example.co.uk",
    "a.b",
    "1.2.3.4",
    "xn--bcher-kva.example",
    "wwwstatus.example.com",
  ]) {
    test(`accepts ${JSON.stringify(domain)}`, () => {
      expect(customDomainSchema.safeParse(domain).success).toBe(true);
    });
  }

  for (const domain of [
    "http://status.example.com",
    "https://status.example.com",
    "www.example.com",
    "localhost",
    "status.example.com/path",
    "status .example.com",
    "status.example.com\n",
    "status..example.com",
    ".example.com",
    "example.com.",
    `${"a".repeat(250)}.com`,
  ]) {
    test(`rejects ${JSON.stringify(domain)}`, () => {
      expect(customDomainSchema.safeParse(domain).success).toBe(false);
    });
  }

  for (const [name, input] of [
    ["repeated '0' then a newline", `${"0".repeat(250)}\n`],
    ["repeated labels then a bad char", `${"a.".repeat(125)}!`],
    ["repeated '0' past the length cap", `${"0".repeat(50_000)}\n`],
  ] as const) {
    test(`returns in under 50 ms on ${name}`, () => {
      const start = performance.now();
      const result = customDomainSchema.safeParse(input);
      expect(performance.now() - start).toBeLessThan(50);
      expect(result.success).toBe(false);
    });
  }
});
