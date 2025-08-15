import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, unique: true, minlength: 3, maxlength: 30 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  avatarUrl: { type: String },
  tokens: {
    // keep a rolling list of active refresh token ids (jtis); on logout/rotate we remove old ones
    refreshJtis: [{ type: String }]
  }
}, { timestamps: true });

UserSchema.index({ username: 'text', email: 'text' });

export const User = mongoose.model('User', UserSchema);
