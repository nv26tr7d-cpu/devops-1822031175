const router = require('express').Router();
const c = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/', c.listCategories);
router.post('/', authorize('admin'), c.createCategory);
router.put('/:id', authorize('admin'), c.updateCategory);
router.delete('/:id', authorize('admin'), c.deleteCategory);

module.exports = router;
