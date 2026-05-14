const router = require('express').Router();
const { upload, uploadImage } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');
const { uploadLimiter } = require('../middleware/rateLimiter');

router.use(protect);
router.post('/image', uploadLimiter, upload.single('image'), uploadImage);

module.exports = router;
