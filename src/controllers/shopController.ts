import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/db';
import { sendSuccess, sendError } from '../utils/responseHandler';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getAllShops = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category } = req.query;

    const filter: any = {};
    if (category && category !== 'All') {
      filter.category = {
        equals: category as string,
        mode: 'insensitive'
      };
    }

    const shops = await prisma.shop.findMany({
      where: filter,
      include: {
        owner: {
          select: {
            name: true,
            email: true,
            phone: true
          }
        }
      }
    });

    return sendSuccess(res, 'Shops fetched successfully', { shops });
  } catch (error) {
    next(error);
  }
};

export const getShopById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params as any;

    const shop = await prisma.shop.findUnique({
      where: { id },
      include: {
        products: true,
        owner: {
          select: {
            name: true,
            email: true,
            phone: true
          }
        }
      }
    });

    if (!shop) {
      return sendError(res, 'Shop not found', 404);
    }

    return sendSuccess(res, 'Shop fetched successfully', { shop });
  } catch (error) {
    next(error);
  }
};

export const createShop = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, category, location, address, phone, description, openTime, closeTime, bannerImage } = req.body;
    const ownerId = req.user?.userId;

    if (!ownerId) {
      return sendError(res, 'Unauthorized', 401);
    }

    if (!name || !category || !location || !address || !phone || !openTime || !closeTime) {
      return sendError(res, 'Required fields missing', 400);
    }

    const newShop = await prisma.shop.create({
      data: {
        ownerId,
        name,
        category,
        location,
        address,
        phone,
        description,
        openTime,
        closeTime,
        bannerImage
      }
    });

    return sendSuccess(res, 'Shop created successfully', { shop: newShop }, 201);
  } catch (error) {
    next(error);
  }
};

export const updateShop = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params as any;
    const ownerId = req.user?.userId;

    if (!ownerId) {
      return sendError(res, 'Unauthorized', 401);
    }

    const shop = await prisma.shop.findUnique({ where: { id } });

    if (!shop) {
      return sendError(res, 'Shop not found', 404);
    }

    // Authorization check
    if (shop.ownerId !== ownerId && req.user?.role !== 'ADMIN') {
      return sendError(res, 'You do not own this shop', 403);
    }

    const updatedShop = await prisma.shop.update({
      where: { id },
      data: req.body
    });

    return sendSuccess(res, 'Shop updated successfully', { shop: updatedShop });
  } catch (error) {
    next(error);
  }
};
