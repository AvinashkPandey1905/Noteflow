const router = require('express').Router();
const { getComments, createComment, addReply, resolveComment, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/document/:documentId', getComments);
router.post('/document/:documentId', createComment);
router.post('/:id/reply', addReply);
router.put('/:id/resolve', resolveComment);
router.delete('/:id', deleteComment);

module.exports = router;
