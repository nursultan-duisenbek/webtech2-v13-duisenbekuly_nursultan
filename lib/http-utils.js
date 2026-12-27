const MAX_BODY_BYTES = 10 * 1024;

function send(res, status, type, body, headers = {}) {
  res.writeHead(status, {
    "Content-Type": type,
    "Content-Length": Buffer.byteLength(body),
    ...headers,
  });
  res.end(body);
}

function sendHtml(res, status, html, headers) {
  send(res, status, "text/html; charset=utf-8", html, headers);
}

function sendJson(res, status, data, headers) {
  send(
    res,
    status,
    "application/json; charset=utf-8",
    JSON.stringify(data),
    headers,
  );
}

function readBody(req, limit = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    function onData(chunk) {
      size += chunk.length;
      if (size > limit) {
        req.off("data", onData);
        req.resume(); // остаток не сохраняем, просто отбрасываем
        const err = new Error("Payload Too Large");
        err.status = 413;
        reject(err);
        return;
      }
      chunks.push(chunk);
    }

    req.on("data", onData);
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function parseQuery(req) {
  const url = new URL(req.url, "http://localhost");
  return { path: url.pathname, query: Object.fromEntries(url.searchParams) };
}

module.exports = { sendHtml, sendJson, send, readBody, parseQuery };
