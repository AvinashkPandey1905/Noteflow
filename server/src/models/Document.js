const mongoose = require('mongoose');
const crypto = require('crypto');

const collaboratorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  permission: {
    type: String,
    enum: ['view', 'edit', 'admin'],
    default: 'view'
  }
}, { _id: false });

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    default: 'Untitled'
  },
  icon: {
    type: String,
    default: ''
  },
  coverImage: {
    type: String,
    default: ''
  },
  workspace: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    default: null
  },
  order: {
    type: Number,
    default: 0
  },
  content: {
    type: mongoose.Schema.Types.Mixed,
    default: []
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  shareLink: {
    type: String,
    unique: true,
    sparse: true
  },
  isArchived: {
    type: Boolean,
    default: false
  },
  isFavorite: {
    type: Boolean,
    default: false
  },
  collaborators: [collaboratorSchema],
  lastEditedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes
documentSchema.index({ workspace: 1, parent: 1, order: 1 });
documentSchema.index({ workspace: 1, isArchived: 1 });
documentSchema.index({ title: 'text' });

// Generate share link
documentSchema.methods.generateShareLink = function() {
  this.shareLink = crypto.randomBytes(16).toString('hex');
  return this.shareLink;
};

module.exports = mongoose.model('Document', documentSchema);
