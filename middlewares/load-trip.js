const service = require('../services/trips.service');
module.exports = async function loadTrip(req, res, next) {
  req.trip = await service.find(req.params.id);
  if (!req.trip) throw Object.assign(new Error('This trip could not be found.'), { status: 404 });
  next();
};
