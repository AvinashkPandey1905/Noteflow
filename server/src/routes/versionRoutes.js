const router = require('express').Router();
const { getVersions, createVersion, restoreVersion } = require('../controllers/versionController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/document/:documentId', getVersions);
router.post('/document/:documentId', createVersion);
router.post('/:versionId/restore', restoreVersion);

module.exports = router;
