import { Router } from 'express';
import { createOrder, getCustomerOrders, getVendorOrders, updateOrderStatus } from '../controllers/orderController';
import { authenticateJWT, authorizeRoles } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';
import { createOrderSchema, updateOrderStatusSchema } from '../validators/orderValidator';

const router = Router();

router.post('/', authenticateJWT, validateRequest(createOrderSchema), createOrder);
router.get('/customer', authenticateJWT, getCustomerOrders);
router.get('/vendor', authenticateJWT, authorizeRoles('VENDOR', 'ADMIN'), getVendorOrders);
router.put('/:id/status', authenticateJWT, authorizeRoles('VENDOR', 'ADMIN'), validateRequest(updateOrderStatusSchema), updateOrderStatus);

export default router;
