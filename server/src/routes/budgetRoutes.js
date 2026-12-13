const { Router } = require('express');
const budget = require('../controllers/budgetController');
const validate = require('../middleware/validate');
const { budgetBody, monthParam } = require('../validators/schemas');

const router = Router();

router.get('/', budget.listBudgets);
router.put('/:month', validate(monthParam, 'params'), validate(budgetBody), budget.setBudget);
router.delete('/:month', validate(monthParam, 'params'), budget.deleteBudget);

module.exports = router;