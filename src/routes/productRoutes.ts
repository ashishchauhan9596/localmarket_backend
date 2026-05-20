import { Router } from 'express';
import { getProductsByShop, getProductById, createProduct, updateProduct, deleteProduct } from '../controllers/productController';
import { authenticateJWT, authorizeRoles } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';
import { createProductSchema, updateProductSchema } from '../validators/productValidator';

const router = Router();

router.get('/shop/:shopId', getProductsByShop);
router.get('/:id', getProductById);
router.post('/', authenticateJWT, authorizeRoles('VENDOR', 'ADMIN'), validateRequest(createProductSchema), createProduct);
router.put('/:id', authenticateJWT, authorizeRoles('VENDOR', 'ADMIN'), validateRequest(updateProductSchema), updateProduct);
router.delete('/:id', authenticateJWT, authorizeRoles('VENDOR', 'ADMIN'), deleteProduct);

export default router;
