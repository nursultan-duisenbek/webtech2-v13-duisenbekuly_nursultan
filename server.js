const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const { calculate } = require("./lib/calculator");
const { validate } = require("./lib/validate");
const storage = require("./lib/storage");
const {
  sendHtml,
  sendJson,
  send,
  readBody,
  parseQuery,
} = require("./lib/http-utils");
const views = require("./lib/views");

const PORT = process.env.PORT || 3000;
const publicFile = (name) =>
  fs.readFile(path.join(__dirname, "public", name), "utf8");

function roundResult(result) {
  const rounded = { ...result };
  for (const key of ["subtotal", "discounts", "fees", "total"]) {
    rounded[key] = Math.round(result[key] * 100) / 100;
  }
  return rounded;
}

async function showForm(req, res) {
  sendHtml(res, 200, views.formPage(await publicFile("index.html")));
}

async function showStyle(req, res) {
  send(res, 200, "text/css; charset=utf-8", await publicFile("style.css"));
}

async function calculateForm(req, res) {
  const raw = Object.fromEntries(new URLSearchParams(await readBody(req)));
  const { ok, values, errors } = validate(raw);
  if (!ok) {
    return sendHtml(
      res,
      400,
      views.formPage(await publicFile("index.html"), raw, errors),
    );
  }
  const result = calculate(values);
  await storage.addRecord(values, result);
  const history = await storage.getHistory(10);
  sendHtml(res, 200, views.resultPage(values, result, history));
}

async function calculateApi(req, res, query) {
  const { ok, values, errors } = validate(query);
  if (!ok) {
    return sendJson(res, 400, { error: "ValidationError", details: errors });
  }
  const record = await storage.addRecord(values, calculate(values));
  sendJson(res, 200, {
    input: record.input,
    result: roundResult(record.result),
    calculatedAt: record.createdAt,
  });
}

async function listHistory(req, res, query) {
  const text = query.limit ?? "20";
  const limit = Number(text);
  if (!/^\d+$/.test(text) || limit < 1 || limit > 100) {
    return sendJson(res, 400, {
      error: "ValidationError",
      details: { limit: "Limit must be a whole number from 1 to 100" },
    });
  }
  sendJson(res, 200, await storage.getHistory(limit));
}

async function deleteHistory(req, res) {
  await storage.clearHistory();
  res.writeHead(204);
  res.end();
}

async function showAbout(req, res) {
  sendHtml(res, 200, views.aboutPage());
}

const routes = new Map([
  ["/", { GET: showForm }],
  ["/style.css", { GET: showStyle }],
  ["/calculate", { POST: calculateForm }],
  ["/api/calculate", { GET: calculateApi }],
  ["/api/history", { GET: listHistory, DELETE: deleteHistory }],
  ["/about", { GET: showAbout }],
]);

function sendError(res, path, status, message, headers) {
  if (path.startsWith("/api/")) {
    return sendJson(res, status, { error: message }, headers);
  }
  sendHtml(res, status, views.messagePage(String(status), message), headers);
}

async function handle(req, res) {
  const start = process.hrtime.bigint();
  res.on("finish", () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(
      `${new Date().toISOString()} ${req.method} ${req.url} ${res.statusCode} ${ms.toFixed(1)}ms`,
    );
  });

  let pathname = "";
  try {
    const parsed = parseQuery(req);
    pathname = parsed.path;

    const methods = routes.get(pathname);
    if (!methods) return sendError(res, pathname, 404, "Not Found");

    if (!Object.hasOwn(methods, req.method)) {
      return sendError(res, pathname, 405, "Method Not Allowed", {
        Allow: Object.keys(methods).join(", "),
      });
    }

    await methods[req.method](req, res, parsed.query);
  } catch (err) {
    if (err.status === 413) {
      return sendError(res, pathname, 413, "Payload Too Large", {
        Connection: "close",
      });
    }
    console.error(err);
    if (!res.headersSent)
      sendError(res, pathname, 500, "Internal Server Error");
  }
}

http.createServer(handle).listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`);
});
