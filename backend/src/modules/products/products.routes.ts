import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import {
  getProduct,
  getProducts,
  postProduct,
  putProduct,
  removeProduct
} from './products.controller.js';
import {
  productParamSchema,
  productPayloadSchema,
  productQuerySchema
} from './products.validation.js';

const router = Router();

router.get('/', validate(productQuerySchema), getProducts);
router.get('/:id', validate(productParamSchema), getProduct);
router.post('/', authenticate, authorize(['ADMIN']), validate(productPayloadSchema), postProduct);
router.put(
  '/:id',
  authenticate,
  authorize(['ADMIN']),
  validate(productParamSchema.merge(productPayloadSchema)),
  putProduct
);
router.delete(
  '/:id',
  authenticate,
  authorize(['ADMIN']),
  validate(productParamSchema),
  removeProduct
);

export default router;
