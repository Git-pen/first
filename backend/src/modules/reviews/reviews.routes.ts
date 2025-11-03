import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import { listReviews, postReview } from './reviews.controller.js';
import { createReviewSchema, getReviewsSchema } from './reviews.validation.js';

const router = Router();

router.get('/:productId', validate(getReviewsSchema), listReviews);
router.post('/', authenticate, validate(createReviewSchema), postReview);

export default router;
