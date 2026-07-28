import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const templateRoot = new URL("../", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the client queue app", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Service Queue<\/title>/i);
  assert.match(html, /Client runtime/);
  assert.match(html, /Service Queue/);
  assert.match(html, /Approve dashboard copy/);
  assert.match(html, /Check mobile filter layout/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);
});

test("ships without starter or persistence code paths", async () => {
  const [css, page, layout, packageJson] = await Promise.all([
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(css, /\.workspace/);
  assert.match(page, /<ClientApp \/>/);
  assert.match(layout, /title:\s*"Service Queue"/);
  assert.doesNotMatch(packageJson, /drizzle|react-loading-skeleton/);
  assert.doesNotMatch(page, /codex-preview|_sites-preview/);
  assert.doesNotMatch(
    layout,
    /codex-preview|_sites-preview|themeColor|\bViewport\b/,
  );

  await assert.rejects(access(new URL("app/_sites-preview", templateRoot)));
});
