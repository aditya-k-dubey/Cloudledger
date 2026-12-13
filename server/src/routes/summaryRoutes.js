const { Router } = require('express');
const { getSummary } = require('../controllers/summaryController');
const validate = require('../middleware/validate');
const { summaryQuery } = require('../validators/schemas');

const router = Router();
router.get('/', validate(summaryQuery, 'query'), getSummary);

module.exports = router;