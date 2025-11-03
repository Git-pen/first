import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import {
  addWishlistItem,
  listWishlist,
  removeWishlistItem
} from './wishlist.controller.js';
import { wishlistBodySchema, wishlistParamSchema } from './wishlist.validation.js';

const router = Router();

router.use(authenticate);
router.get('/', listWishlist);
router.post('/', validate(wishlistBodySchema), addWishlistItem);
router.delete('/:productId', validate(wishlistParamSchema), removeWishlistItem);

export default router;
