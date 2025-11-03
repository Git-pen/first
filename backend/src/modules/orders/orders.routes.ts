import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import { checkout, getOrder, getOrders, setOrderStatus } from './orders.controller.js';
import { checkoutSchema, orderParamSchema, updateStatusSchema } from './orders.validation.js';

const router = Router();

router.use(authenticate);
router.post('/checkout', validate(checkoutSchema), checkout);
router.get('/', getOrders);
router.get('/:id', validate(orderParamSchema), getOrder);
router.put(
  '/:id/status',
  authorize(['ADMIN']),
  validate(updateStatusSchema),
  setOrderStatus
);

export default router;
