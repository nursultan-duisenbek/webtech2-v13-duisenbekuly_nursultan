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
