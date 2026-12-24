const router = require('express').Router();
router.get('/', require('../controllers/calculator.controller').estimate);
module.exports = router;
