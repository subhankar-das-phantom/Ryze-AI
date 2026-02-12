import mongoose from 'mongoose';

const versionSchema = new mongoose.Schema({
  versionId: { type: Number, required: true, unique: true, index: true },
  code: { type: String, required: true },
  plan: { type: mongoose.Schema.Types.Mixed, required: true },
  prompt: { type: String, required: true },
  explanation: { type: String, default: '' },
  timestamp: { type: String, required: true },
}, {
  timestamps: true,
});

const Version = mongoose.model('Version', versionSchema);
export default Version;
