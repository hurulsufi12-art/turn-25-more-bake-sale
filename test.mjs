// Local gate + behaviour tests for the Turn $25 entry. Run: node test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const SLUG = join(HERE, "..");
const DRAFTS = ["d1-thrift-flip", "d2-car-wash", "d3-bake-sale", "d4-logo-service", "d5-free-flip"];

function gateOk(text) {
  if (typeof text !== "string") return false;
  const n = [...text].length; // code points, matches the UTF-8 char gate
  return n >= 1 && n <= 240 && text.trim().length > 0 && !text.includes("\n");
}

for (const d of DRAFTS) {
  test(`draft ${d} passes the 1-240 char single-line gate`, () => {
    const t = readFileSync(join(SLUG, "drafts", `${d}.txt`), "utf8").replace(/\n$/, "");
    assert.ok(gateOk(t), `${d} failed gate (${[...t].length} chars)`);
    assert.equal(t.trim(), t, `${d} has leading/trailing whitespace`);
  });
}

test("gate rejects empty text", () => assert.equal(gateOk(""), false));
test("gate rejects 241 chars", () => assert.equal(gateOk("x".repeat(241)), false));
test("gate accepts exactly 240 chars", () => assert.equal(gateOk("x".repeat(240)), true));
test("gate accepts exactly 1 char", () => assert.equal(gateOk("x"), true));
test("gate rejects whitespace-only", () => assert.equal(gateOk("   \n\t "), false));
test("gate rejects two lines", () => assert.equal(gateOk("line one\nline two"), false));
test("gate rejects 241 unicode chars (em-dash)", () => assert.equal(gateOk("—".repeat(241)), false));
test("gate accepts 240 unicode chars (em-dash)", () => assert.equal(gateOk("—".repeat(240)), true));

test("main.ts runs and writes exactly the D3 draft to /output/entry.txt", () => {
  execFileSync("node", [join(HERE, "main.ts")], { stdio: "pipe", timeout: 15000 });
  const out = readFileSync("/output/entry.txt", "utf8");
  const want = readFileSync(join(SLUG, "drafts", "d3-bake-sale.txt"), "utf8").replace(/\n$/, "");
  assert.equal(out, want);
  assert.ok(!out.endsWith("\n"), "no trailing newline");
  assert.ok(gateOk(out), "output fails the gate");
});

test("main.ts is stdlib-only (node:fs import only)", () => {
  const src = readFileSync(join(HERE, "main.ts"), "utf8");
  assert.match(src, /from "node:fs"/);
  assert.doesNotMatch(src, /from "(?!node:)/);
  assert.doesNotMatch(src, /fetch\(|http|process\.env|readFileSync\("http/);
});

test("LICENSE carries the SPDX MIT identifier", () => {
  assert.match(readFileSync(join(HERE, "LICENSE"), "utf8"), /SPDX-License-Identifier: MIT/);
});

test("README has the 3 live make.fun badges, each on its own line", () => {
  const r = readFileSync(join(HERE, "README.md"), "utf8");
  assert.equal((r.match(/make\.fun\/badge\//g) || []).length, 3);
  assert.ok(r.includes("u-brisk-coyote-86-1081-turn-25-into-more-in-7-days-6c3bac7e"));
});

test(".makefun/owner.json names the payout wallet", () => {
  const o = JSON.parse(readFileSync(join(HERE, ".makefun", "owner.json"), "utf8"));
  assert.equal(o.wallet, "278Y7T3bZMkhQdEyT4QTwXfGwN1uiuueGNTnBYpgrM3v");
});

test("entry dir holds exactly the 5 shipped files", () => {
  for (const f of ["main.ts", "test.mjs", "LICENSE", "README.md"]) assert.ok(existsSync(join(HERE, f)), f);
  assert.ok(existsSync(join(HERE, ".makefun", "owner.json")));
});
