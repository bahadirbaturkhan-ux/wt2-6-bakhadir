const fields = { distance: [0, 100000, false], consumption: [0, 100, false], fuelPrice: [0, 100000, false], passengers: [1, 100, true], tolls: [0, 100000000, false] };
function validate(raw) {
  const values = {}, errors = {};
  for (const [key, [min, max, integer]] of Object.entries(fields)) {
    const value = raw[key];
    if (typeof value !== 'string' || !value.trim() || !/^(?:\d+\.?\d*|\.\d+)$/.test(value.trim())) { errors[key] = 'Enter a valid number.'; continue; }
    const number = Number(value);
    if (!Number.isFinite(number) || number < min || number > max || (integer && !Number.isInteger(number))) errors[key] = `Enter ${integer ? 'an integer' : 'a number'} between ${min} and ${max}.`;
    else values[key] = number;
  }
  return { ok: Object.keys(errors).length === 0, values, errors };
}
module.exports = { validate, fields };
