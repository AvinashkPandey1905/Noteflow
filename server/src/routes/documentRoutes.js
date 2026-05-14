const router = require('express').Router();
const {
  getDocuments, getDocument, createDocument, updateDocument,
  deleteDocument, restoreDocument, moveDocument, duplicateDocument,
  getDocumentByShareLink, generateShareLink
} = require('../controllers/documentController');
const { protect } = require('../middleware/auth');

// Public route for shared documents
router.get('/share/:shareLink', getDocumentByShareLink);

// Protected routes
router.use(protect);
router.get('/', getDocuments);
router.post('/', createDocument);
router.get('/:id', getDocument);
router.put('/:id', updateDocument);
router.delete('/:id', deleteDocument);
router.put('/:id/restore', restoreDocument);
router.put('/:id/move', moveDocument);
router.post('/:id/duplicate', duplicateDocument);
router.post('/:id/share', generateShareLink);

module.exports = router;
