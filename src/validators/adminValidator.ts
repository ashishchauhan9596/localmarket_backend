import Joi from 'joi';

export const updateRoleSchema = Joi.object({
  role: Joi.string().valid('CUSTOMER', 'VENDOR', 'ADMIN').required().messages({
    'any.only': 'Role must be CUSTOMER, VENDOR, or ADMIN',
    'any.required': 'Role is required',
  }),
});
