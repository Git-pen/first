import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import { signUpload } from './uploads.controller.js';
import { createSignedUrlSchema } from './uploads.validation.js';

const router = Router();

router.post('/s3/sign', authenticate, authorize(['ADMIN']), validate(createSignedUrlSchema), signUpload);

export default router;
