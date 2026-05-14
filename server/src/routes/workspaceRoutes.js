const router = require('express').Router();
const { getWorkspaces, updateWorkspace, addMember, removeMember } = require('../controllers/workspaceController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getWorkspaces);
router.put('/:id', updateWorkspace);
router.post('/:id/members', addMember);
router.delete('/:id/members/:userId', removeMember);

module.exports = router;
