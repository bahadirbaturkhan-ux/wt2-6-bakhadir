const { RuleError } = require('../services/trips.service');
const names = { 400: 'ValidationError', 404: 'NotFound', 405: 'MethodNotAllowed', 409: 'Conflict', 413: 'PayloadTooLarge' };
module.exports = function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err instanceof RuleError ? { missing: 404, invalid: 400, conflict: 409 }[err.kind] : err.status;
  const code = names[status] ? status : 500;
  if (code === 500) console.error(err.stack || err);
  const message = code === 500 ? 'Internal server error.' : err.message;
  const details = err.details || (err.field ? { [err.field]: message } : {});
  res.status(code);
  if (req.originalUrl.split('?')[0].match(/^\/api(?:\/|$)/)) {
    if (code === 500) return res.json({ error: 'InternalServerError' });
    return res.json({ error: names[code], message, ...(Object.keys(details).length ? { details } : {}) });
  }
  if (res.locals.formView && [400, 409].includes(code)) {
    return res.render(res.locals.formView, { values: res.locals.values, errors: details, message });
  }
  res.render('error', { code, message, details });
};
