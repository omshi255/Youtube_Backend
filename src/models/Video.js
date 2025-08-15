// import mongoose from 'mongoose';

// const VideoSchema = new mongoose.Schema({
//   title: { type: String, required: true, trim: true, maxlength: 120 },
//   description: { type: String, trim: true, maxlength: 5000 },
//   owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
//   videoUrl: { type: String, required: true }, // In production, store S3/GCS URL; here a string
//   thumbnailUrl: { type: String },
//   views: { type: Number, default: 0 },
//   isPublic: { type: Boolean, default: true },
//   tags: [{ type: String, trim: true, lowercase: true }],
// }, { timestamps: true });

// VideoSchema.index({ title: 'text', description: 'text', tags: 1, owner: 1, isPublic: 1 });

// export const Video = mongoose.model('Video', VideoSchema);
import mongoose from 'mongoose';

const VideoSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 5000 },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  videoUrl: { type: String, required: true },
  thumbnailUrl: { type: String },
  views: { type: Number, default: 0 },
  isPublic: { type: Boolean, default: true },
  tags: [{ type: String, trim: true, lowercase: true }],
}, { timestamps: true });

// Sirf text search ke liye title & description ka index
VideoSchema.index({ title: 'text', description: 'text' });

// Optional: normal index tags par alag se (text nahi)
VideoSchema.index({ tags: 1 });
VideoSchema.index({ owner: 1 });
VideoSchema.index({ isPublic: 1 });

export const Video = mongoose.model('Video', VideoSchema);
