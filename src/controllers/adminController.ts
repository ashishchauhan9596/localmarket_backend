import { Response, NextFunction } from 'express';
import { prisma } from '../config/db';
import { sendSuccess, sendError } from '../utils/responseHandler';
import { AuthRequest } from '../middlewares/authMiddleware';

export const updateUserRole = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params as any;
    const { role } = req.body; // CUSTOMER, VENDOR, ADMIN

    // Verify the user exists
    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    // Update the role
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      }
    });

    return sendSuccess(res, 'User role updated successfully', { user: updatedUser });
  } catch (error) {
    next(error);
  }
};
