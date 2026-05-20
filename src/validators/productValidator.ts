import Joi from 'joi';

export const createProductSchema = Joi.object({
  shopId: Joi.string().uuid().required().messages({
    'string.uuid': 'shopId must be a valid UUID',
    'any.required': 'shopId is required',
  }),
  name: Joi.string().min(2).max(100).trim().required().messages({
    'string.min': 'Product name must be at least 2 characters',
    'any.required': 'Product name is required',
  }),
  category: Joi.string().trim().required().messages({
    'any.required': 'Category is required',
  }),
  price: Joi.number().positive().required().messages({
    'number.positive': 'Price must be a positive number',
    'any.required': 'Price is required',
  }),
  unit: Joi.string().trim().required().messages({
    'any.required': 'Unit is required (e.g., kg, unit, pack)',
  }),
  stock: Joi.number().integer().min(0).optional().default(0).messages({
    'number.min': 'Stock cannot be negative',
  }),
  isAvailable: Joi.boolean().optional().default(true),
  description: Joi.string().max(500).allow('', null).optional(),
  image: Joi.string().uri().allow('', null).optional().messages({
    'string.uri': 'Image must be a valid URL',
  }),
});

export const updateProductSchema = Joi.object({
  name: Joi.string().min(2).max(100).trim().optional(),
  category: Joi.string().trim().optional(),
  price: Joi.number().positive().optional(),
  unit: Joi.string().trim().optional(),
  stock: Joi.number().integer().min(0).optional(),
  isAvailable: Joi.boolean().optional(),
  description: Joi.string().max(500).allow('', null).optional(),
  image: Joi.string().uri().allow('', null).optional(),
}).min(1);
