const router = require('express').Router();
const trips = require('../controllers/trips.controller');
const calc = require('../controllers/calculator.controller');
const { validate } = require('../middlewares/validate');
const { query } = require('../schemas/trips');
router.use((req, res, next) => { res.locals.api = true; next(); });
router.get('/trips', validate(query, 'query'), trips.list);
router.get('/trips/:id', require('../middlewares/load-trip'), trips.show);
router.get('/calculate', calc.estimate);
router.route('/history').get(calc.history).delete(calc.clear).all((req, res, next) => {
  res.set('Allow', 'GET, DELETE');
  next(Object.assign(new Error('Use GET or DELETE for history.'), { status: 405 }));
});
router.get('/history.csv', calc.csv);
module.exports = router;
