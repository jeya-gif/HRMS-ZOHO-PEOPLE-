import Joi from 'joi';

/** Supports GUID primary keys and legacy integer ids */
const guidOrInt = Joi.alternatives().try(Joi.string().uuid(), Joi.number().integer());

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

export const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  first_name: Joi.string().max(100).required(),
  last_name: Joi.string().max(100).required(),
  role_name: Joi.string().valid('Admin', 'HR', 'Manager', 'Employee').default('Employee'),
});

export const employeeSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  first_name: Joi.string().max(100).required(),
  last_name: Joi.string().max(100).required(),
  employee_code: Joi.string().max(50).required(),
  department_id: guidOrInt.allow(null, ''),
  location_id: guidOrInt.allow(null, ''),
  job_position_id: guidOrInt.allow(null, ''),
  manager_id: Joi.string().uuid().allow(null, ''),
  hire_date: Joi.date().allow(null),
  phone: Joi.string().max(30).allow(null, ''),
  employment_type: Joi.string().max(50).allow(null, ''),
  address_line1: Joi.string().max(500).allow(null, ''),
  city: Joi.string().max(100).allow(null, ''),
  state: Joi.string().max(100).allow(null, ''),
  country: Joi.string().max(100).allow(null, ''),
  pincode: Joi.string().max(20).allow(null, ''),
  role_name: Joi.string().valid('Admin', 'HR', 'Manager', 'Employee').default('Employee'),
});

export const departmentSchema = Joi.object({
  department_name: Joi.string().max(150).required(),
  description: Joi.string().max(500).allow(null, ''),
  is_active: Joi.boolean().default(true),
});

export const locationSchema = Joi.object({
  location_name: Joi.string().max(150).required(),
  address: Joi.string().max(500).allow(null, ''),
  city: Joi.string().max(100).allow(null, ''),
  country: Joi.string().max(100).allow(null, ''),
  is_active: Joi.boolean().default(true),
});

export const jobPositionSchema = Joi.object({
  position_title: Joi.string().max(150).required(),
  department_id: Joi.number().integer().allow(null),
  description: Joi.string().max(500).allow(null, ''),
  is_active: Joi.boolean().default(true),
});

export const leaveTypeSchema = Joi.object({
  type_name: Joi.string().max(100).required(),
  description: Joi.string().max(500).allow(null, ''),
  max_days_per_year: Joi.number().min(0).default(0),
  is_paid: Joi.boolean().default(true),
  is_active: Joi.boolean().default(true),
});

export const leaveBalanceSchema = Joi.object({
  employee_id: guidOrInt.required(),
  leave_type_id: guidOrInt.required(),
  year: Joi.number().integer().required(),
  allocated_days: Joi.number().min(0).required(),
});

export const leaveRequestSchema = Joi.object({
  leave_type_id: guidOrInt.required(),
  start_date: Joi.date().required(),
  end_date: Joi.date().required(),
  reason: Joi.string().max(1000).allow(null, ''),
});

export const timesheetSchema = Joi.object({
  week_start: Joi.date().required(),
  week_end: Joi.date().required(),
});

export const timesheetEntrySchema = Joi.object({
  entry_date: Joi.date().required(),
  hours_worked: Joi.number().min(0).max(24).required(),
  project_name: Joi.string().max(200).allow(null, ''),
  description: Joi.string().max(1000).allow(null, ''),
});

export const validate = (schema, source = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[source], { abortEarly: false, stripUnknown: true });
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: error.details.map((d) => ({ field: d.path.join('.'), message: d.message })),
    });
  }
  req[source] = value;
  next();
};
