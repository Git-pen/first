import { Router } from 'express';
import { authenticate, authorize } from '../../middlewares/authenticate.js';
import { analytics, inventory, users } from './admin.controller.js';

const router = Router();

router.use(authenticate, authorize(['ADMIN']));
router.get('/analytics', analytics);
router.get('/inventory', inventory);
router.get('/users', users);

export default router;
