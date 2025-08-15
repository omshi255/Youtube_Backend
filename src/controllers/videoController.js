import { StatusCodes } from 'http-status-codes';
import Joi from 'joi';
import { Video } from '../models/Video.js';

const createSchema = Joi.object({
  title: Joi.string().min(1).max(120).required(),
  description: Joi.string().max(5000).allow(''),
  videoUrl: Joi.string().uri().required(),
  isPublic: Joi.boolean().default(true),
  tags: Joi.array().items(Joi.string().trim().lowercase()).default([])
});

const updateSchema = Joi.object({
  title: Joi.string().min(1).max(120),
  description: Joi.string().max(5000).allow(''),
  videoUrl: Joi.string().uri(),
  isPublic: Joi.boolean(),
  tags: Joi.array().items(Joi.string().trim().lowercase())
});

export const VideoController = {
  list: async (req, res, next) => {
    try {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
      const q = (req.query.q || '').trim();
      const filter = { isPublic: true };
      if (q) filter.$text = { $search: q };
      const [items, total] = await Promise.all([
        Video.find(filter).sort({ createdAt: -1 }).skip((page-1)*limit).limit(limit).lean(),
        Video.countDocuments(filter)
      ]);
      res.json({ success: true, data: { items, page, limit, total } });
    } catch (err) { next(err); }
  },

  myVideos: async (req, res, next) => {
    try {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
      const [items, total] = await Promise.all([
        Video.find({ owner: req.user.sub }).sort({ createdAt: -1 }).skip((page-1)*limit).limit(limit).lean(),
        Video.countDocuments({ owner: req.user.sub })
      ]);
      res.json({ success: true, data: { items, page, limit, total } });
    } catch (err) { next(err); }
  },

  get: async (req, res, next) => {
    try {
      const v = await Video.findById(req.params.id).lean();
      if (!v) return res.status(StatusCodes.NOT_FOUND).json({ success: false, error: { message: 'Not found' } });
      res.json({ success: true, data: v });
    } catch (err) { next(err); }
  },

  create: async (req, res, next) => {
    try {
      const data = await createSchema.validateAsync(req.body, { abortEarly: false, stripUnknown: true });
      const doc = {
        ...data,
        owner: req.user.sub,
      };
      if (req.file) {
        doc.thumbnailUrl = `/${req.file.path.replace(/\\/g,'/')}`;
      }
      const v = await Video.create(doc);
      res.status(StatusCodes.CREATED).json({ success: true, data: v });
    } catch (err) {
      if (err.isJoi) err.statusCode = 422;
      next(err);
    }
  },

  update: async (req, res, next) => {
    try {
      const v = await Video.findById(req.params.id);
      if (!v) return res.status(StatusCodes.NOT_FOUND).json({ success: false, error: { message: 'Not found' } });
      if (v.owner.toString() !== req.user.sub && req.user.role !== 'admin') {
        return res.status(StatusCodes.FORBIDDEN).json({ success: false, error: { message: 'Forbidden' } });
      }
      const data = await updateSchema.validateAsync(req.body, { abortEarly: false, stripUnknown: true });
      if (req.file) {
        data.thumbnailUrl = `/${req.file.path.replace(/\\/g,'/')}`;
      }
      Object.assign(v, data);
      await v.save();
      res.json({ success: true, data: v });
    } catch (err) {
      if (err.isJoi) err.statusCode = 422;
      next(err);
    }
  },

  remove: async (req, res, next) => {
    try {
      const v = await Video.findById(req.params.id);
      if (!v) return res.status(StatusCodes.NOT_FOUND).json({ success: false, error: { message: 'Not found' } });
      if (v.owner.toString() !== req.user.sub && req.user.role !== 'admin') {
        return res.status(StatusCodes.FORBIDDEN).json({ success: false, error: { message: 'Forbidden' } });
      }
      await v.deleteOne();
      res.json({ success: true, data: { message: 'Deleted' } });
    } catch (err) { next(err); }
  },
};
