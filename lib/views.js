const student = require("./student");
const { LIMITS } = require("./validate");

const ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
const money = (value) => `${Number(value).toFixed(2)} KZT`;
const CATEGORY_LABELS = {
  short_stay: "Short stay",
  weekly_stay: "Weekly stay (10% off)",
};

const footer = () =>
  `<footer>${escapeHtml(student.name)} · ID ${escapeHtml(student.id)}</footer>`;

function layout(title, body) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
<main>
<h1>${escapeHtml(title)}</h1>
${body}
<p><a href="/about">About</a></p>
</main>
${footer()}
</body>
</html>`;
}

function formPage(template, values = {}, errors = {}) {
  const messages = Object.values(errors)
    .map((m) => `<li>${escapeHtml(m)}</li>`)
    .join("");
  const slots = {
    errors: messages ? `<ul class="errors" role="alert">${messages}</ul>` : "",
    footer: footer(),
    rateMin: LIMITS.nightlyRate.min,
    rateMax: LIMITS.nightlyRate.max,
    guestsMin: LIMITS.guests.min,
    guestsMax: LIMITS.guests.max,
    dateMin: LIMITS.date.min,
    dateMax: LIMITS.date.max,
  };
  for (const name of ["nightlyRate", "checkIn", "checkOut", "guests"]) {
    slots[name] = escapeHtml(values[name]);
  }
  for (const season of ["low", "mid", "high"]) {
    slots[`season_${season}`] = values.season === season ? "selected" : "";
  }
  const bedYes = values.extraBed === "yes" || values.extraBed === "true";
  slots.bedYes = bedYes ? "selected" : "";
  slots.bedNo = bedYes ? "" : "selected";

  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => slots[key] ?? "");
}

function table(rows) {
  return `<table>${rows.map(([k, v]) => `<tr><th>${k}</th><td>${escapeHtml(v)}</td></tr>`).join("")}</table>`;
}

function resultPage(input, result, history) {
  const rows = history
    .map(
      (r) => `<tr>
    <td>${escapeHtml(r.input.checkIn)} → ${escapeHtml(r.input.checkOut)}</td>
    <td>${escapeHtml(r.result.nights)}</td>
    <td>${money(r.result.total)}</td>
  </tr>`,
    )
    .join("");

  return layout(
    "Stay price",
    `
<p class="badge ${result.category}">${CATEGORY_LABELS[result.category]}</p>
<h2>Result</h2>
${table([
  ["Nights", result.nights],
  ["Subtotal", money(result.subtotal)],
  ["Discounts", money(result.discounts)],
  ["Fees", money(result.fees)],
  ["Total", money(result.total)],
])}
<h2>Your input</h2>
${table([
  ["Nightly rate", money(input.nightlyRate)],
  ["Check-in", input.checkIn],
  ["Check-out", input.checkOut],
  ["Guests", input.guests],
  ["Extra bed", input.extraBed ? "yes" : "no"],
  ["Season", input.season],
])}
<p><a href="/">Calculate again</a> · <a href="#history">Last 10 calculations</a></p>
<h2 id="history">Last 10 calculations</h2>
<table><tr><th>Dates</th><th>Nights</th><th>Total</th></tr>${rows}</table>`,
  );
}

function aboutPage() {
  return layout(
    "About",
    `${table([
      ["Name", student.name],
      ["Student ID", student.id],
      ["Variant", student.variant],
      ["Domain", student.domain],
    ])}<p><a href="/">Back to the form</a></p>`,
  );
}

function messagePage(title, message) {
  return layout(
    title,
    `<p>${escapeHtml(message)}</p><p><a href="/">Back to the form</a></p>`,
  );
}

module.exports = { formPage, resultPage, aboutPage, messagePage };
