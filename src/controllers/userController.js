import { StatusCodes } from 'http-status-codes';
import Joi from 'joi';
import { User } from '../models/User.js';

const updateSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30),
});

export const UserController = {
  me: async (req, res, next) => {
    try {
      const user = await User.findById(req.user.sub).select('-passwordHash -tokens').lean();
      res.json({ success: true, data: user });
    } catch (err) { next(err); }
  },

  updateMe: async (req, res, next) => {
    try {
      const data = await updateSchema.validateAsync(req.body, { abortEarly: false, stripUnknown: true });
      const update = { ...data };
      if (req.file) {
        update.avatarUrl = `/${req.file.path.replace(/\\/g,'/')}`;
      }
      const user = await User.findByIdAndUpdate(req.user.sub, update, { new: true }).select('-passwordHash -tokens').lean();
      res.json({ success: true, data: user });
    } catch (err) {
      if (err.isJoi) err.statusCode = 422;
      next(err);
    }
  }
};
