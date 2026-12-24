const service = require('../services/trips.service');
const schema = require('../schemas/trips');
const notices = { created: 'Trip created.', updated: 'Trip updated.', deleted: 'Trip deleted.' };
function formContext(req, res, next) {
  Object.assign(res.locals, { formView: 'trips/form', values: req.body || req.trip || {},
    action: req.trip ? '/trips/' + req.trip.id : '/trips', editing: Boolean(req.trip), schema });
  next();
}
async function list(req, res) {
  const query = req.validated;
  const limit = query.limit ?? (res.locals.api && !query.page ? undefined : 6);
  const result = await service.list({ ...query, limit });
  if (res.locals.api) return res.json(result.trips);
  const link = page => '/trips?' + new URLSearchParams({ ...query, page, limit });
  res.render('trips/list', { ...result, query, limit, schema, link, notice: notices[req.query.msg] || '' });
}
function show(req, res) {
  if (res.locals.api) return res.json(req.trip);
  res.render('trips/show', { trip: req.trip, notice: notices[req.query.msg] || '' });
}
function form(req, res) { res.render('trips/form', { errors: {}, message: '' }); }
async function save(req, res) {
  const trip = await service.save(req.validated, req.trip?.id);
  res.redirect(303, `/trips/${trip.id}?msg=${req.trip ? 'updated' : 'created'}`);
}
async function remove(req, res) {
  await service.remove(req.trip.id);
  res.redirect(303, '/trips?msg=deleted');
}
module.exports = { list, show, formContext, form, save, remove };
