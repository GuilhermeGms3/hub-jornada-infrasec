const { createHash } = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const catalog = require("../apps/learn/src/certifications/ccna-anki-catalog.json");

function createAnkiBridge({ directory, apiKey, connect = globalThis.fetch }) {
  let importing = false;
  const action = (name, params = {}) => ({
    action: name,
    version: 6,
    params,
    ...(apiKey ? { key: apiKey } : {}),
  });

  async function anki(request) {
    const reply = await connect("http://127.0.0.1:8765", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(12000),
      redirect: "error",
    });
    if (!reply.ok) throw new Error("Anki-Connect request failed");
    const payload = await reply.json();
    if (!payload || payload.error !== null || !Object.hasOwn(payload, "result"))
      throw new Error("Anki-Connect action failed");
    return payload.result;
  }

  async function progress(packages) {
    const ids = await anki(action("deckNamesAndIds"));
    if (!ids || typeof ids !== "object" || Array.isArray(ids))
      throw new Error("Invalid deck list");
    const known = packages.filter(
      ({ deck }) => Number.isSafeInteger(ids[deck]) && ids[deck] > 0,
    );
    const actions = known.flatMap(({ deck }) => {
      const query = `did:${ids[deck]}`;
      return [
        action("findCards", { query }),
        action("findCards", { query: `${query} prop:reps>0` }),
      ];
    });
    const raw = actions.length ? await anki(action("multi", { actions })) : [];
    if (!Array.isArray(raw) || raw.length !== actions.length)
      throw new Error("Invalid card counts");
    const counts = raw.map((entry) => {
      // Anki-Connect reports individual results with their own result/error envelope.
      if (!entry || entry.error !== null || !Array.isArray(entry.result))
        throw new Error("Invalid card search result");
      return entry.result.length;
    });
    const byDeck = new Map(
      known.map(({ deck }, index) => [
        deck,
        [counts[index * 2], counts[index * 2 + 1]],
      ]),
    );
    return packages.map(({ deck, cards }) => {
      const [total, reviewed] = byDeck.get(deck) ?? [0, 0];
      return {
        deck,
        expected: cards,
        total,
        reviewed: Math.min(total, reviewed),
      };
    });
  }

  async function importPending(packages, before) {
    const errors = [];
    let imported = 0;
    const root = await fs.realpath(directory).catch(() => undefined);
    for (const [index, pack] of packages.entries()) {
      if (before[index].total >= pack.cards) continue;
      try {
        if (!root) throw new Error("Missing acervo");
        const file = path.join(root, pack.file);
        const info = await fs.lstat(file);
        if (!info.isFile() || info.size !== pack.bytes)
          throw new Error("Package metadata mismatch");
        const sha256 = createHash("sha256")
          .update(await fs.readFile(file))
          .digest("hex");
        if (sha256 !== pack.sha256) throw new Error("Package digest mismatch");
        if ((await anki(action("importPackage", { path: file }))) !== true)
          throw new Error("Import refused");
        imported++;
      } catch {
        errors.push(pack.file);
      }
    }
    return { imported, errors };
  }

  function send(response, code, payload) {
    response.writeHead(code, {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    });
    response.end(JSON.stringify(payload));
  }

  return async function handleAnki(request, response, pathname) {
    const route = /^\/__anki\/week\/(1[01]|[1-9])\/(status|import)$/.exec(
      pathname,
    );
    if (!route)
      return send(response, 404, { error: "Bancada Anki indisponível." });
    // The bridge is only reachable by a browser on the Hub's loopback origin.
    const loopback = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);
    const port = request.socket.localPort;
    const hosts = [`127.0.0.1:${port}`, `localhost:${port}`, `[::1]:${port}`];
    if (
      request.method !== "POST" ||
      !loopback.has(request.socket.localAddress) ||
      !loopback.has(request.socket.remoteAddress) ||
      !hosts.includes(request.headers.host) ||
      request.headers.origin !== `http://${request.headers.host}` ||
      request.headers["x-infrasec-anki"] !== "1" ||
      request.headers["transfer-encoding"] !== undefined ||
      Number(request.headers["content-length"] ?? "0") !== 0
    )
      return send(response, 403, {
        error: "Abra o Hub no endereço local para conectar ao Anki.",
      });

    const packages = catalog[route[1]];
    const shouldImport = route[2] === "import";
    if (shouldImport && importing)
      return send(response, 409, {
        error:
          "Uma importação já está em andamento. Aguarde e consulte o progresso.",
      });
    if (shouldImport) importing = true;
    try {
      const before = await progress(packages);
      if (!shouldImport) return send(response, 200, { decks: before });
      const result = await importPending(packages, before);
      const decks = result.imported ? await progress(packages) : before;
      return send(response, 200, { decks, ...result });
    } catch {
      return send(response, 503, {
        error:
          "Abra o Anki Desktop com um perfil ativo e o complemento Anki-Connect habilitado.",
      });
    } finally {
      if (shouldImport) importing = false;
    }
  };
}

module.exports = { createAnkiBridge };
