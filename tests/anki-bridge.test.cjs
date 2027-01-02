const assert = require("node:assert/strict");
const http = require("node:http");
const path = require("node:path");
const { test } = require("node:test");
const { createAnkiBridge } = require("../scripts/anki-bridge.cjs");
const catalog = require("../apps/learn/src/certifications/ccna-anki-catalog.json");

test("a ponte exige origem local e lê revisões sem importar", async (t) => {
  const calls = [];
  const connect = async (url, init) => {
    assert.equal(url, "http://127.0.0.1:8765");
    const call = JSON.parse(init.body);
    calls.push(call);
    if (call.action === "deckNamesAndIds")
      return Response.json({
        error: null,
        result: { [catalog[11][0].deck]: 9001 },
      });
    assert.equal(call.action, "multi");
    assert.deepEqual(
      call.params.actions.map(({ params }) => params.query),
      ["did:9001", "did:9001 prop:reps>0"],
    );
    return Response.json({
      error: null,
      result: [
        { error: null, result: [10, 11] },
        { error: null, result: [11] },
      ],
    });
  };
  const bridge = createAnkiBridge({
    directory: path.resolve("missing-folder"),
    connect,
  });
  const server = http.createServer(
    (req, res) => void bridge(req, res, req.url),
  );
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = (operation, origin) =>
    fetch(`${base}/__anki/week/11/${operation}`, {
      method: "POST",
      headers: { origin, "x-infrasec-anki": "1" },
    });
  assert.equal((await request("import", "https://example.org")).status, 403);
  assert.equal(calls.length, 0);
  const response = await request("status", base);
  assert.equal(response.status, 200);
  const { decks } = await response.json();
  assert.deepEqual(decks, [
    {
      deck: catalog[11][0].deck,
      expected: catalog[11][0].cards,
      total: 2,
      reviewed: 1,
    },
  ]);
  const partial = await (await request("import", base)).json();
  assert.equal(partial.imported, 0);
  assert.deepEqual(partial.errors, [catalog[11][0].file]);
  assert.deepEqual(
    calls.map(({ action }) => action),
    ["deckNamesAndIds", "multi", "deckNamesAndIds", "multi"],
  );
});

test("baralho já completo é ignorado em novas importações", async (t) => {
  const pack = catalog[11][0];
  const connect = async (_, init) => {
    const { action } = JSON.parse(init.body);
    assert.notEqual(action, "importPackage");
    return Response.json({
      error: null,
      result:
        action === "deckNamesAndIds"
          ? { [pack.deck]: 123 }
          : [
              {
                error: null,
                result: Array.from({ length: pack.cards }, (_, i) => i),
              },
              { error: null, result: [] },
            ],
    });
  };
  const bridge = createAnkiBridge({
    directory: path.resolve("missing-folder"),
    connect,
  });
  const server = http.createServer(
    (req, res) => void bridge(req, res, req.url),
  );
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(`${base}/__anki/week/11/import`, {
    method: "POST",
    headers: { origin: base, "x-infrasec-anki": "1" },
  });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.imported, 0);
  assert.deepEqual(result.errors, []);
});
