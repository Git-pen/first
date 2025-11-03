import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import { addItem, getUserCart, removeItem } from './cart.controller.js';
import { cartItemParamSchema, cartItemSchema } from './cart.validation.js';

const router = Router();

router.use(authenticate);
router.get('/', getUserCart);
router.post('/', validate(cartItemSchema), addItem);
router.put('/', validate(cartItemSchema), addItem);
router.delete('/:productId', validate(cartItemParamSchema), removeItem);

export default router;
