const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const DATA_FILE = path.join(__dirname, "..", "data", "history.json");

let queue = Promise.resolve();

function enqueue(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

async function read() {
  let text;
  try {
    text = await fs.readFile(DATA_FILE, "utf8");
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
  const data = JSON.parse(text);
  if (!Array.isArray(data)) throw new Error("history.json is not an array");
  return data;
}

async function write(records) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tmp = `${DATA_FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(records, null, 2));
  await fs.rename(tmp, DATA_FILE);
}

function addRecord(input, result) {
  return enqueue(async () => {
    const records = await read();
    const record = {
      id: crypto.randomUUID(),
      input,
      result,
      createdAt: new Date().toISOString(),
    };
    records.push(record);
    await write(records);
    return record;
  });
}

function getHistory(limit) {
  return enqueue(async () => (await read()).reverse().slice(0, limit));
}

function clearHistory() {
  return enqueue(() => write([]));
}

module.exports = { addRecord, getHistory, clearHistory };
