import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import { login, logout, me, oauth, register } from './auth.controller.js';
import { loginSchema, oauthSchema, registerSchema } from './auth.validation.js';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/oauth', validate(oauthSchema), oauth);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, me);

export default router;
