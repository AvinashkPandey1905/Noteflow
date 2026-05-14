const Document = require('../models/Document');
const Version = require('../models/Version');

// @desc    Get all documents for a workspace
// @route   GET /api/documents?workspace=xxx
const getDocuments = async (req, res) => {
  try {
    const { workspace, parent, archived, favorite, search } = req.query;

    if (!workspace) {
      return res.status(400).json({
        success: false,
        message: 'Workspace ID is required'
      });
    }

    const query = { workspace, isArchived: archived === 'true' };

    if (parent === 'root' || !parent) {
      query.parent = null;
    } else if (parent !== 'all') {
      query.parent = parent;
    }

    if (favorite === 'true') {
      query.isFavorite = true;
      delete query.parent;
    }

    if (search) {
      query.$text = { $search: search };
      delete query.parent;
    }

    const documents = await Document.find(query)
      .sort({ order: 1, updatedAt: -1 })
      .select('title icon parent order isFavorite isArchived updatedAt')
      .lean();

    // For tree view, also get child counts
    const docIds = documents.map(d => d._id);
    const childCounts = await Document.aggregate([
      { $match: { parent: { $in: docIds }, isArchived: false } },
      { $group: { _id: '$parent', count: { $sum: 1 } } }
    ]);

    const countMap = {};
    childCounts.forEach(c => { countMap[c._id.toString()] = c.count; });

    const enriched = documents.map(doc => ({
      ...doc,
      hasChildren: (countMap[doc._id.toString()] || 0) > 0,
      childCount: countMap[doc._id.toString()] || 0
    }));

    res.json({
      success: true,
      data: enriched
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single document
// @route   GET /api/documents/:id
const getDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('author', 'name email avatar')
      .populate('lastEditedBy', 'name email avatar');

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Build breadcrumb path
    const breadcrumbs = [];
    let current = document;
    while (current.parent) {
      const parentDoc = await Document.findById(current.parent).select('title icon parent').lean();
      if (parentDoc) {
        breadcrumbs.unshift({ _id: parentDoc._id, title: parentDoc.title, icon: parentDoc.icon });
        current = parentDoc;
      } else break;
    }

    res.json({
      success: true,
      data: { ...document.toObject(), breadcrumbs }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new document
// @route   POST /api/documents
const createDocument = async (req, res) => {
  try {
    const { title, workspace, parent, icon } = req.body;

    // Get max order for siblings
    const maxOrder = await Document.findOne(
      { workspace, parent: parent || null }
    ).sort({ order: -1 }).select('order').lean();

    const document = await Document.create({
      title: title || 'Untitled',
      workspace,
      author: req.user._id,
      lastEditedBy: req.user._id,
      parent: parent || null,
      icon: icon || '',
      order: (maxOrder?.order || 0) + 1,
      content: []
    });

    res.status(201).json({
      success: true,
      data: document
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update document
// @route   PUT /api/documents/:id
const updateDocument = async (req, res) => {
  try {
    const { title, content, icon, coverImage, isFavorite, isPublic } = req.body;
    const updates = { lastEditedBy: req.user._id };

    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (icon !== undefined) updates.icon = icon;
    if (coverImage !== undefined) updates.coverImage = coverImage;
    if (isFavorite !== undefined) updates.isFavorite = isFavorite;
    if (isPublic !== undefined) updates.isPublic = isPublic;

    const document = await Document.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    res.json({
      success: true,
      data: document
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete (archive) document
// @route   DELETE /api/documents/:id
const deleteDocument = async (req, res) => {
  try {
    const { permanent } = req.query;

    if (permanent === 'true') {
      // Permanently delete document and all children
      const childIds = await getDescendantIds(req.params.id);
      await Document.deleteMany({ _id: { $in: [req.params.id, ...childIds] } });
      await Version.deleteMany({ document: { $in: [req.params.id, ...childIds] } });
    } else {
      // Soft delete (archive)
      await Document.findByIdAndUpdate(req.params.id, { isArchived: true });
      // Also archive children
      const childIds = await getDescendantIds(req.params.id);
      if (childIds.length > 0) {
        await Document.updateMany(
          { _id: { $in: childIds } },
          { isArchived: true }
        );
      }
    }

    res.json({
      success: true,
      message: permanent === 'true' ? 'Document permanently deleted' : 'Document archived'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Restore archived document
// @route   PUT /api/documents/:id/restore
const restoreDocument = async (req, res) => {
  try {
    const document = await Document.findByIdAndUpdate(
      req.params.id,
      { isArchived: false },
      { new: true }
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    res.json({ success: true, data: document });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Move document (change parent)
// @route   PUT /api/documents/:id/move
const moveDocument = async (req, res) => {
  try {
    const { parent, order } = req.body;
    const updates = {};

    if (parent !== undefined) updates.parent = parent || null;
    if (order !== undefined) updates.order = order;

    const document = await Document.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    res.json({ success: true, data: document });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Duplicate document
// @route   POST /api/documents/:id/duplicate
const duplicateDocument = async (req, res) => {
  try {
    const source = await Document.findById(req.params.id).lean();
    if (!source) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const duplicate = await Document.create({
      title: `${source.title} (Copy)`,
      icon: source.icon,
      coverImage: source.coverImage,
      workspace: source.workspace,
      author: req.user._id,
      lastEditedBy: req.user._id,
      parent: source.parent,
      order: source.order + 0.5,
      content: source.content,
      isPublic: false
    });

    res.status(201).json({ success: true, data: duplicate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get document by share link
// @route   GET /api/documents/share/:shareLink
const getDocumentByShareLink = async (req, res) => {
  try {
    const document = await Document.findOne({
      shareLink: req.params.shareLink,
      isPublic: true
    })
      .populate('author', 'name avatar')
      .select('-collaborators');

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found or not public'
      });
    }

    res.json({ success: true, data: document });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Generate share link
// @route   POST /api/documents/:id/share
const generateShareLink = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const shareLink = document.generateShareLink();
    document.isPublic = true;
    await document.save();

    res.json({
      success: true,
      data: { shareLink, url: `${process.env.CLIENT_URL}/share/${shareLink}` }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Helper: Get all descendant document IDs
async function getDescendantIds(parentId) {
  const children = await Document.find({ parent: parentId }).select('_id').lean();
  let ids = children.map(c => c._id);
  for (const child of children) {
    const grandchildren = await getDescendantIds(child._id);
    ids = ids.concat(grandchildren);
  }
  return ids;
}

module.exports = {
  getDocuments,
  getDocument,
  createDocument,
  updateDocument,
  deleteDocument,
  restoreDocument,
  moveDocument,
  duplicateDocument,
  getDocumentByShareLink,
  generateShareLink
};
