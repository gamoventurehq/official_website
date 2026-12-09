import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  aiReferenceEndpoints,
  aiReferenceFaqs,
  aiReferenceRoutes,
  aiReferenceServices,
  aiReferenceWorks,
  formatLlmsFullText,
} from "./ai-reference";

test("For AI reference stays in exact parity with public/llms-full.txt", () => {
  const filePath = path.join(process.cwd(), "public", "llms-full.txt");
  const diskText = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n").trim();
  const generatedText = formatLlmsFullText().replace(/\r\n/g, "\n").trim();

  assert.equal(generatedText, diskText);
});

test("For AI reference covers services, context pointers, FAQs, endpoints, and live client works without retired entries", () => {
  const generatedText = formatLlmsFullText();

  assert.equal(aiReferenceServices.length, 4);
  assert.equal(aiReferenceWorks.length, 3);
  assert.ok(aiReferenceRoutes.length >= 8);
  assert.ok(aiReferenceFaqs.length >= 4);
  assert.ok(aiReferenceEndpoints.some((endpoint) => endpoint.path === "/llms-full.txt"));
  assert.ok(aiReferenceEndpoints.some((endpoint) => endpoint.path === "/pricing.md"));
  assert.ok(generatedText.includes("karmarisedglobal.com"));
  assert.ok(generatedText.includes("almarisedbrand.com"));
  assert.ok(generatedText.includes("shreemarutitransportservice.in"));
  assert.ok(!generatedText.includes("Egg Express"));
  assert.ok(!generatedText.includes("Procedural Ink Engine"));
});
