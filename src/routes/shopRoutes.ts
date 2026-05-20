import { Router } from 'express';
import { getAllShops, getShopById, createShop, updateShop } from '../controllers/shopController';
import { authenticateJWT, authorizeRoles } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';
import { createShopSchema, updateShopSchema } from '../validators/shopValidator';

const router = Router();

router.get('/', getAllShops);
router.get('/:id', getShopById);
router.post('/', authenticateJWT, authorizeRoles('VENDOR', 'ADMIN'), validateRequest(createShopSchema), createShop);
router.put('/:id', authenticateJWT, authorizeRoles('VENDOR', 'ADMIN'), validateRequest(updateShopSchema), updateShop);

export default router;
