import { Router } from 'express';
import { register, login, getProfile } from '../controllers/authController';
import { authenticateJWT } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';
import { registerSchema, loginSchema } from '../validators/authValidator';

const router = Router();

router.post('/register', validateRequest(registerSchema), register);
router.post('/login', validateRequest(loginSchema), login);
router.get('/profile', authenticateJWT, getProfile);

export default router;
