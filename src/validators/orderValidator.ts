import Joi from 'joi';

export const createOrderSchema = Joi.object({
  shopId: Joi.string().uuid().required().messages({
    'string.uuid': 'shopId must be a valid UUID',
    'any.required': 'shopId is required to place an order',
  }),
  items: Joi.array()
    .items(
      Joi.object({
        productId: Joi.string().uuid().required().messages({
          'string.uuid': 'productId must be a valid UUID',
          'any.required': 'productId is required for order items',
        }),
        quantity: Joi.number().integer().min(1).required().messages({
          'number.min': 'Quantity must be at least 1',
          'any.required': 'Quantity is required',
        }),
      })
    )
    .min(1)
    .required()
    .messages({
      'array.min': 'Order must contain at least 1 item',
      'any.required': 'Order items are required',
    }),
});

export const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid('PENDING', 'CONFIRMED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED')
    .required()
    .messages({
      'any.only': 'Status must be PENDING, CONFIRMED, OUT_FOR_DELIVERY, DELIVERED, or CANCELLED',
      'any.required': 'Status is required to update order status',
    }),
});
