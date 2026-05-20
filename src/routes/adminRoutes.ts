import { Router } from 'express';
import { updateUserRole } from '../controllers/adminController';
import { authenticateJWT, authorizeRoles } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';
import { updateRoleSchema } from '../validators/adminValidator';

const router = Router();

// Only ADMINs can access this route
router.put('/users/:id/role', authenticateJWT, authorizeRoles('ADMIN'), validateRequest(updateRoleSchema), updateUserRole);

export default router;
