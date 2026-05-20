import Joi from 'joi';

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/; // HH:MM

export const createShopSchema = Joi.object({
  name: Joi.string().min(2).max(100).trim().required().messages({
    'string.min': 'Shop name must be at least 2 characters',
    'any.required': 'Shop name is required',
  }),
  category: Joi.string().trim().required().messages({
    'any.required': 'Shop category is required',
  }),
  location: Joi.string().trim().required().messages({
    'any.required': 'Location coordinates or region is required',
  }),
  address: Joi.string().trim().required().messages({
    'any.required': 'Address is required',
  }),
  phone: Joi.string()
    .pattern(/^\+?[0-9]{10,15}$/)
    .required()
    .messages({
      'string.pattern.base': 'Phone number must be between 10 and 15 digits',
      'any.required': 'Phone number is required',
    }),
  description: Joi.string().max(500).allow('', null).messages({
    'string.max': 'Description cannot exceed 500 characters',
  }),
  openTime: Joi.string().pattern(timeRegex).required().messages({
    'string.pattern.base': 'Open time must be in HH:MM format (24-hour)',
    'any.required': 'Open time is required',
  }),
  closeTime: Joi.string().pattern(timeRegex).required().messages({
    'string.pattern.base': 'Close time must be in HH:MM format (24-hour)',
    'any.required': 'Close time is required',
  }),
  bannerImage: Joi.string().uri().allow('', null).messages({
    'string.uri': 'Banner image must be a valid URL',
  }),
});

export const updateShopSchema = Joi.object({
  name: Joi.string().min(2).max(100).trim().optional(),
  category: Joi.string().trim().optional(),
  location: Joi.string().trim().optional(),
  address: Joi.string().trim().optional(),
  phone: Joi.string().pattern(/^\+?[0-9]{10,15}$/).optional(),
  description: Joi.string().max(500).allow('', null).optional(),
  openTime: Joi.string().pattern(timeRegex).optional(),
  closeTime: Joi.string().pattern(timeRegex).optional(),
  bannerImage: Joi.string().uri().allow('', null).optional(),
}).min(1); // At least one field must be provided for update
