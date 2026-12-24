const fs = require('node:fs/promises');
const path = require('node:path');
const file = process.env.TRIPS_FILE || path.join(__dirname, '../data/trips.json');
let pending = Promise.resolve();
async function read() {
  const rows = JSON.parse(await fs.readFile(file, 'utf8'));
  if (!Array.isArray(rows)) throw new Error('Invalid trip store');
  return rows;
}
// Serialize the entire read/modify/write operation within this process.
function mutate(change) {
  const task = pending.then(async () => {
    const rows = await read();
    const result = change(rows);
    await fs.writeFile(file + '.tmp', JSON.stringify(rows, null, 2) + '\n');
    await fs.rename(file + '.tmp', file);
    return result;
  });
  pending = task.catch(() => {});
  return task;
}
module.exports = { all: read, mutate };
