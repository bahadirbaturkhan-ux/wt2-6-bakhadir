const { randomUUID } = require('node:crypto');
const { calculate } = require('../lib/calculator');
const { validate, fields } = require('../lib/validate');
const storage = require('../lib/storage');
const { invalid } = require('../middlewares/validate');
const labels = { distance: 'Distance (km)', consumption: 'Fuel consumption (L/100 km)', fuelPrice: 'Fuel price (KZT/L)', passengers: 'Passengers', tolls: 'One-way tolls (KZT)' };
async function estimate(req, res) {
  const values = (req.method === 'POST' ? req.body : req.query) || {};
  Object.assign(res.locals, { formView: 'calculator', fields, labels, values, result: null });
  if (req.method === 'GET' && !res.locals.api && !Object.keys(values).length)
    return res.render('calculator', { errors: {} });
  const checked = validate(values);
  if (!checked.ok) throw invalid(checked.errors);
  const result = calculate(checked.values);
  const createdAt = new Date().toISOString();
  await storage.append({ id: randomUUID(), input: checked.values, result, createdAt });
  if (res.locals.api) return res.json({ input: checked.values, result, calculatedAt: createdAt });
  res.render('calculator', { result, errors: {} });
}
async function history(req, res) {
  const limit = req.query.limit ?? (res.locals.api ? '20' : '10');
  if (typeof limit !== 'string' || !/^(?:[1-9]\d?|100)$/.test(limit)) throw invalid({ limit: 'Choose a limit from 1 to 100.' });
  const records = (await storage.history()).reverse().slice(0, Number(limit));
  if (res.locals.api) return res.json(records);
  res.render('history', { records });
}
async function csv(req, res) {
  const quote = value => '"' + String(value).replaceAll('"', '""') + '"';
  const rows = (await storage.history()).reverse().map(r => [r.id, r.createdAt, JSON.stringify(r.input), JSON.stringify(r.result)].map(quote).join(','));
  res.attachment('history.csv').type('text/csv').send(['id,createdAt,input,result', ...rows].join('\r\n'));
}
async function clear(req, res) { await storage.clear(); res.sendStatus(204); }
module.exports = { estimate, history, csv, clear };
