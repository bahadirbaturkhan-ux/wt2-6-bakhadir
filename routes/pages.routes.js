const router = require('express').Router();
const c = require('../controllers/calculator.controller');
router.get('/', (req, res) => res.render('home'));
router.get('/about', (req, res) => res.render('about'));
router.post('/calculate', c.estimate);
router.get('/history', c.history);
module.exports = router;
