const fs = require('node:fs/promises');
const path = require('node:path');
const file = process.env.HISTORY_FILE || path.join(__dirname, '../data/history.json');
let queue = Promise.resolve();
function serial(fn) { const task = queue.then(fn); queue = task.catch(() => {}); return task; }
async function read() { try { const data = JSON.parse(await fs.readFile(file, 'utf8')); if (!Array.isArray(data)) throw new Error('History must be an array'); return data; } catch (e) { if (e.code === 'ENOENT') return []; throw e; } }
async function write(data) { await fs.mkdir(path.dirname(file), { recursive: true }); await fs.writeFile(file, JSON.stringify(data, null, 2) + '\n'); }
const history = () => serial(read);
const append = entry => serial(async () => { const data = await read(); data.push(entry); await write(data); });
const clear = () => serial(() => write([]));
module.exports = { history, append, clear };
