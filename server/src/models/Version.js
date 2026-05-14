const mongoose = require('mongoose');

const versionSchema = new mongoose.Schema({
  document: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  content: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  title: {
    type: String,
    default: 'Untitled'
  },
  editedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  version: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

versionSchema.index({ document: 1, version: -1 });

module.exports = mongoose.model('Version', versionSchema);
