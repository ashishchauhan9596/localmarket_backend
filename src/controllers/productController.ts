import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/db';
import { sendSuccess, sendError } from '../utils/responseHandler';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getProductsByShop = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { shopId } = req.params as any;

    const products = await prisma.product.findMany({
      where: { shopId }
    });

    return sendSuccess(res, 'Products fetched successfully', { products });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params as any;

    const product = await prisma.product.findUnique({
      where: { id }
    });

    if (!product) {
      return sendError(res, 'Product not found', 404);
    }

    return sendSuccess(res, 'Product fetched successfully', { product });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shopId, name, category, price, unit, stock, isAvailable, description, image } = req.body;
    const vendorId = req.user?.userId;

    if (!vendorId) {
      return sendError(res, 'Unauthorized', 401);
    }

    if (!shopId || !name || !category || price === undefined || !unit) {
      return sendError(res, 'Required fields missing', 400);
    }

    // Verify vendor owns this shop
    const shop = await prisma.shop.findUnique({ where: { id: shopId } });
    if (!shop) {
      return sendError(res, 'Shop not found', 404);
    }

    if (shop.ownerId !== vendorId && req.user?.role !== 'ADMIN') {
      return sendError(res, 'You do not own this shop', 403);
    }

    const newProduct = await prisma.product.create({
      data: {
        shopId,
        name,
        category,
        price: parseFloat(price),
        unit,
        stock: stock !== undefined ? parseInt(stock) : 0,
        isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
        description,
        image
      }
    });

    return sendSuccess(res, 'Product created successfully', { product: newProduct }, 201);
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params as any;
    const vendorId = req.user?.userId;

    if (!vendorId) {
      return sendError(res, 'Unauthorized', 401);
    }

    const product = await prisma.product.findUnique({
      where: { id },
      include: { shop: true }
    }) as any;

    if (!product) {
      return sendError(res, 'Product not found', 404);
    }

    // Authorization check (must own shop OR be admin)
    if (product.shop.ownerId !== vendorId && req.user?.role !== 'ADMIN') {
      return sendError(res, 'You do not own the shop this product belongs to', 403);
    }

    const updateData = { ...req.body };
    if (updateData.price !== undefined) updateData.price = parseFloat(updateData.price);
    if (updateData.stock !== undefined) updateData.stock = parseInt(updateData.stock);
    if (updateData.isAvailable !== undefined) updateData.isAvailable = Boolean(updateData.isAvailable);

    // Remove the shop nested relation if sent
    delete updateData.shop;

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: updateData
    });

    return sendSuccess(res, 'Product updated successfully', { product: updatedProduct });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params as any;
    const vendorId = req.user?.userId;

    if (!vendorId) {
      return sendError(res, 'Unauthorized', 401);
    }

    const product = await prisma.product.findUnique({
      where: { id },
      include: { shop: true }
    }) as any;

    if (!product) {
      return sendError(res, 'Product not found', 404);
    }

    if (product.shop.ownerId !== vendorId && req.user?.role !== 'ADMIN') {
      return sendError(res, 'You do not own the shop this product belongs to', 403);
    }

    await prisma.product.delete({ where: { id } });

    return sendSuccess(res, 'Product deleted successfully');
  } catch (error) {
    next(error);
  }
};
