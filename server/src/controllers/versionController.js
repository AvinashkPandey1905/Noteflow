const Version = require('../models/Version');
const Document = require('../models/Document');

const getVersions = async (req, res) => {
  try {
    const versions = await Version.find({ document: req.params.documentId })
      .populate('editedBy', 'name email avatar')
      .sort({ version: -1 })
      .limit(50);
    res.json({ success: true, data: versions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createVersion = async (req, res) => {
  try {
    const document = await Document.findById(req.params.documentId);
    if (!document) return res.status(404).json({ success: false, message: 'Document not found' });

    const lastVersion = await Version.findOne({ document: document._id }).sort({ version: -1 });
    const version = await Version.create({
      document: document._id,
      content: document.content,
      title: document.title,
      editedBy: req.user._id,
      version: (lastVersion?.version || 0) + 1
    });
    res.status(201).json({ success: true, data: version });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const restoreVersion = async (req, res) => {
  try {
    const version = await Version.findById(req.params.versionId);
    if (!version) return res.status(404).json({ success: false, message: 'Version not found' });

    // Save current state as a new version before restoring
    const document = await Document.findById(version.document);
    const lastVersion = await Version.findOne({ document: document._id }).sort({ version: -1 });
    await Version.create({
      document: document._id,
      content: document.content,
      title: document.title,
      editedBy: req.user._id,
      version: (lastVersion?.version || 0) + 1
    });

    // Restore
    document.content = version.content;
    document.title = version.title;
    document.lastEditedBy = req.user._id;
    await document.save();

    res.json({ success: true, data: document });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getVersions, createVersion, restoreVersion };
