import { Response, NextFunction } from 'express';
import { prisma } from '../config/db';
import { sendSuccess, sendError } from '../utils/responseHandler';
import { AuthRequest } from '../middlewares/authMiddleware';

export const createOrder = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const customerId = req.user?.userId;
    const { shopId, items } = req.body; // items: Array of { productId, quantity }

    if (!customerId) {
      return sendError(res, 'Unauthorized', 401);
    }

    if (!shopId || !items || !Array.isArray(items) || items.length === 0) {
      return sendError(res, 'Shop ID and order items are required', 400);
    }

    // 1. Verify Shop exists
    const shop = await prisma.shop.findUnique({ where: { id: shopId } });
    if (!shop) {
      return sendError(res, 'Shop not found', 404);
    }

    // 2. Fetch product details and check stock
    const productIds = items.map((i: any) => i.productId);
    const dbProducts = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        shopId: shopId // Ensure products belong to this shop
      }
    });

    if (dbProducts.length !== items.length) {
      return sendError(res, 'One or more products are invalid or do not belong to this shop', 400);
    }

    let totalAmount = 0;
    const orderItemsToCreate: any[] = [];

    for (const item of items) {
      const product = dbProducts.find((p: any) => p.id === item.productId);
      if (!product) continue;

      if (!product.isAvailable || product.stock < item.quantity) {
        return sendError(res, `Product ${product.name} is either out of stock or unavailable`, 400);
      }

      totalAmount += product.price * item.quantity;
      orderItemsToCreate.push({
        productId: product.id,
        quantity: item.quantity,
        priceAtPurchase: product.price
      });
    }

    // 3. Perform atomic transaction: Create Order, create OrderItems, decrement Product stock
    const order = await prisma.$transaction(async (tx: any) => {
      // Create the order
      const newOrder = await tx.order.create({
        data: {
          customerId,
          shopId,
          totalAmount,
          status: 'PENDING',
          items: {
            create: orderItemsToCreate
          }
        },
        include: {
          items: {
            include: {
              product: true
            }
          }
        }
      });

      // Update product stock
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity
            }
          }
        });
      }

      return newOrder;
    });

    return sendSuccess(res, 'Order placed successfully', { order }, 201);
  } catch (error) {
    next(error);
  }
};

export const getCustomerOrders = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const customerId = req.user?.userId;

    if (!customerId) {
      return sendError(res, 'Unauthorized', 401);
    }

    const orders = await prisma.order.findMany({
      where: { customerId },
      include: {
        shop: {
          select: { name: true, bannerImage: true }
        },
        items: {
          include: {
            product: {
              select: { name: true, image: true, unit: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return sendSuccess(res, 'Customer orders fetched successfully', { orders });
  } catch (error) {
    next(error);
  }
};

export const getVendorOrders = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const vendorId = req.user?.userId;

    if (!vendorId) {
      return sendError(res, 'Unauthorized', 401);
    }

    // Find all shops owned by this vendor
    const shops = await prisma.shop.findMany({
      where: { ownerId: vendorId },
      select: { id: true }
    });

    const shopIds = shops.map((s: any) => s.id);

    const orders = await prisma.order.findMany({
      where: {
        shopId: { in: shopIds }
      },
      include: {
        customer: {
          select: { name: true, email: true, phone: true }
        },
        shop: {
          select: { name: true }
        },
        items: {
          include: {
            product: {
              select: { name: true, image: true, unit: true }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return sendSuccess(res, 'Vendor orders fetched successfully', { orders });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params as any;
    const { status } = req.body; // PENDING, CONFIRMED, OUT_FOR_DELIVERY, DELIVERED, CANCELLED
    const userId = req.user?.userId;

    if (!userId) {
      return sendError(res, 'Unauthorized', 401);
    }

    if (!status) {
      return sendError(res, 'Status is required', 400);
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { shop: true }
    }) as any;

    if (!order) {
      return sendError(res, 'Order not found', 404);
    }

    // Check if the current user is the shop owner or admin
    if (order.shop.ownerId !== userId && req.user?.role !== 'ADMIN') {
      return sendError(res, 'You do not have permission to manage this order', 403);
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status },
      include: {
        items: {
          include: { product: true }
        }
      }
    });

    return sendSuccess(res, `Order status updated to ${status}`, { order: updatedOrder });
  } catch (error) {
    next(error);
  }
};
