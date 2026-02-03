import { Router } from 'express';
import { body } from 'express-validator';
import { authMiddleware } from '../middleware/auth.js';
import { createTransaction, getTransactions, getTransaction, updateTransaction, deleteTransaction, exportCSV } from '../controllers/transactionController.js';
import { CATEGORY_ENUM, TYPE_ENUM } from '../models/Transaction.js';

const router = Router();

router.use(authMiddleware);

router.get('/', getTransactions);
router.get('/export/csv', exportCSV);
router.get('/:id', getTransaction);

router.post(
  '/',
  [
    body('title').notEmpty(),
    body('amount').isFloat({ gt: 0 }),
    body('category').isIn(CATEGORY_ENUM),
    body('date').isISO8601(),
    body('type').isIn(TYPE_ENUM),
    body('notes').optional().isString()
  ],
  createTransaction
);

router.put(
  '/:id',
  [
    body('title').notEmpty(),
    body('amount').isFloat({ gt: 0 }),
    body('category').isIn(CATEGORY_ENUM),
    body('date').isISO8601(),
    body('type').isIn(TYPE_ENUM),
    body('notes').optional().isString()
  ],
  updateTransaction
);

router.delete('/:id', deleteTransaction);

export default router;