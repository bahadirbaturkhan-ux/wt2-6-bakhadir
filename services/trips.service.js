const { randomUUID } = require('node:crypto');
const repo = require('../models/trips.repository');
class RuleError extends Error {
  constructor(message, field, kind) {
    super(message);
    this.field = field;
    this.kind = kind;
  }
}
function check(input, rows, id) {
  if (input.endDate < input.startDate) {
    throw new RuleError('Choose an end date on or after departure.', 'endDate', 'invalid');
  }
  const duplicate = rows.some(trip => trip.id !== id && trip.country === input.country &&
    trip.startDate === input.startDate && trip.title.toLowerCase() === input.title.toLowerCase());
  if (duplicate) throw new RuleError('This trip already exists for that country and departure date.', 'title', 'conflict');
}
function save(input, id) {
  return repo.mutate(rows => {
    const index = id ? rows.findIndex(row => row.id === id) : -1;
    if (id && index === -1) throw new RuleError('Trip not found.', null, 'missing');
    check(input, rows, id);
    const now = new Date().toISOString();
    const trip = { ...input, id: id || randomUUID(), createdAt: rows[index]?.createdAt || now, updatedAt: now };
    if (id) rows[index] = trip;
    else rows.push(trip);
    return trip;
  });
}
function remove(id) {
  return repo.mutate(rows => {
    const index = rows.findIndex(row => row.id === id);
    if (index < 0) throw new RuleError('Trip not found.', null, 'missing');
    rows.splice(index, 1);
  });
}
async function list({ q = '', status, sort = 'startDate', order = 'asc', page = 1, limit }) {
  const needle = q.toLowerCase();
  const rows = (await repo.all()).filter(t => (!status || t.status === status) &&
    [t.title, t.country, t.status].some(value => value.toLowerCase().includes(needle)));
  rows.sort((a, b) => {
    const cmp = sort === 'budget' ? a.budget - b.budget : a[sort].localeCompare(b[sort]);
    return (order === 'desc' ? -cmp : cmp) || a.id.localeCompare(b.id);
  });
  const pages = limit ? Math.max(1, Math.ceil(rows.length / limit)) : 1;
  const current = Math.min(page, pages);
  return { trips: limit ? rows.slice((current - 1) * limit, current * limit) : rows, total: rows.length, page: current, pages };
}
async function find(id) { return (await repo.all()).find(t => t.id === id); }
module.exports = { find, list, save, remove, RuleError };
