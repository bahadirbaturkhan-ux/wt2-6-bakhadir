function invalid(details) {
  return Object.assign(new Error('Check the highlighted fields.'), { status: 400, name: 'ValidationError', details });
}
function validate(schema, source = 'body') {
  return function validateFields(req, res, next) {
    const raw = req[source] || {};
    const values = {}, errors = {};
    for (const [key, rule] of Object.entries(schema)) {
      let value = raw[key];
      if (value === undefined || (typeof value === 'string' && !value.trim())) {
        if (rule.required) errors[key] = 'This field is required.';
        else if (value !== undefined && !rule.allowBlank) errors[key] = 'Choose a valid value.';
        continue;
      }
      if (typeof value !== 'string') { errors[key] = 'Supply one value.'; continue; }
      value = value.trim();
      if (rule.uppercase) value = value.toUpperCase();
      if (rule.type === 'number' || rule.type === 'integer') {
        const number = Number(value);
        if (!/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) || !Number.isFinite(number) ||
            (rule.type === 'integer' && !Number.isSafeInteger(number)) || number < rule.min || number > rule.max) {
          errors[key] = `Enter a valid ${rule.type} from ${rule.min} to ${rule.max}.`;
        }
        value = number;
      } else if (rule.type === 'date') {
        const date = new Date(value + 'T00:00:00Z');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(date.getTime()) ||
            date.toISOString().slice(0, 10) !== value) errors[key] = 'Enter a real calendar date.';
      } else if (rule.type === 'enum') {
        if (!rule.options.includes(value)) errors[key] = rule.message || 'Choose one of the listed options.';
      } else if (value.length < rule.min || value.length > rule.max) errors[key] = `Use ${rule.min}–${rule.max} characters.`;
      values[key] = value;
    }
    if (Object.keys(errors).length) return next(invalid(errors));
    req.validated = values;
    next();
  };
}
module.exports = { validate, invalid };
