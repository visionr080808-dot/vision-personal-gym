import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import ts from "typescript";

const dir = mkdtempSync(path.join(tmpdir(), "trial-"));
function compile(source, name) {
  const js = ts.transpileModule(readFileSync(source, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  writeFileSync(path.join(dir, name), js);
}
compile("functions/api/trial.ts", "api.mjs");
const { onRequestPost } = await import(path.join(dir, "api.mjs"));

const good = { name: "テスト", tel: "090-0000-0000", age: "30", gender: "女性", note: "土曜午前希望\n肩こり", agree: true };
const env = { TRIAL_WEBHOOK_URL: "https://example.invalid/hook", TRIAL_WEBHOOK_SECRET: "s" };
const call = (body, e = env, headers = {}) =>
  onRequestPost({ request: new Request("https://pt-vision.com/api/trial", { method: "POST", headers, body: JSON.stringify(body) }), env: e });

test("不正な入力と他サイトからの送信は受け付けない", async () => {
  assert.equal((await call({ ...good, age: "abc" })).status, 400);
  assert.equal((await call({ ...good, age: "999" })).status, 400);
  assert.equal((await call({ ...good, gender: "" })).status, 400);
  assert.equal((await call({ ...good, name: " " })).status, 400);
  assert.equal((await call({ ...good, tel: "abc" })).status, 400);
  assert.equal((await call({ ...good, agree: false })).status, 400);
  assert.equal((await call(null)).status, 400);
  assert.equal((await call(good, env, { Origin: "https://evil.example" })).status, 403);
});

test("通知先が未設定なら受け付けない", async () => {
  assert.equal((await call(good, {})).status, 503);
});

test("成功・通知先の障害", async () => {
  const real = globalThis.fetch;
  try {
    let sent;
    globalThis.fetch = async (_u, init) => ((sent = JSON.parse(init.body)), Response.json({ ok: true }));
    assert.equal((await call(good)).status, 200);
    assert.equal(sent.secret, "s");
    assert.equal(sent.note, good.note);
    globalThis.fetch = async () => { throw new Error("down"); };
    assert.equal((await call(good)).status, 502);
  } finally {
    globalThis.fetch = real;
  }
});
