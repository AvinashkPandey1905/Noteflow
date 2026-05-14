const Workspace = require('../models/Workspace');

// @desc    Get user's workspaces
// @route   GET /api/workspaces
const getWorkspaces = async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      $or: [
        { owner: req.user._id },
        { 'members.user': req.user._id }
      ]
    }).populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    res.json({ success: true, data: workspaces });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update workspace
// @route   PUT /api/workspaces/:id
const updateWorkspace = async (req, res) => {
  try {
    const { name, icon, settings } = req.body;
    const workspace = await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({ success: false, message: 'Workspace not found' });
    }

    if (workspace.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only workspace owner can update settings' });
    }

    if (name) workspace.name = name;
    if (icon) workspace.icon = icon;
    if (settings) workspace.settings = { ...workspace.settings, ...settings };

    await workspace.save();
    res.json({ success: true, data: workspace });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add member to workspace
// @route   POST /api/workspaces/:id/members
const addMember = async (req, res) => {
  try {
    const { userId, role } = req.body;
    const workspace = await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({ success: false, message: 'Workspace not found' });
    }

    const existing = workspace.members.find(m => m.user.toString() === userId);
    if (existing) {
      return res.status(400).json({ success: false, message: 'User is already a member' });
    }

    workspace.members.push({ user: userId, role: role || 'editor' });
    await workspace.save();

    const updated = await Workspace.findById(req.params.id)
      .populate('members.user', 'name email avatar');

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove member from workspace
// @route   DELETE /api/workspaces/:id/members/:userId
const removeMember = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id);

    if (!workspace) {
      return res.status(404).json({ success: false, message: 'Workspace not found' });
    }

    workspace.members = workspace.members.filter(
      m => m.user.toString() !== req.params.userId
    );
    await workspace.save();

    res.json({ success: true, data: workspace });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getWorkspaces, updateWorkspace, addMember, removeMember };
