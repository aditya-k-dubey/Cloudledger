const { Router } = require('express');
const cost = require('../controllers/costController');
const validate = require('../middleware/validate');
const validateObjectId = require('../middleware/validateObjectId');
const { createCostSchema, updateCostSchema, listCostsQuery } = require('../validators/schemas');

const router = Router();

router.get('/', validate(listCostsQuery, 'query'), cost.listCosts);
router.post('/', validate(createCostSchema), cost.createCost);
router.get('/:id', validateObjectId, cost.getCost);
router.patch('/:id', validateObjectId, validate(updateCostSchema), cost.updateCost);
router.delete('/:id', validateObjectId, cost.deleteCost);

module.exports = router;