const router = require('express').Router();
const fs = require('fs');
const path = require('path');
const { body, validationResult } = require('express-validator');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { CATEGORIES } = require('../config/constants');

const escapeRegex = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/items?search=&category=&location=&type=&status=&sort=newest|oldest&limit=
router.get('/', async (req, res, next) => {
  try {
    const { search, category, location, type, status, sort, limit } = req.query;
    const q = {};
    // String() stops NoSQL-injection such as ?type[$ne]=x
    if (type) q.type = String(type);
    if (category) q.category = String(category);
    if (status) q.status = String(status);
    if (location) q.location = new RegExp(escapeRegex(location), 'i');
    if (search) {
      const r = new RegExp(escapeRegex(search), 'i');
      q.$or = [{ title: r }, { description: r }];
    }
    let query = Item.find(q).populate('owner', 'name').sort({ date: sort === 'oldest' ? 1 : -1, createdAt: -1 });
    if (limit) query = query.limit(Math.min(parseInt(limit, 10) || 0, 50));
    res.json(await query);
  } catch (e) { next(e); }
});

// Custom feature: duplicate / possible-match alert
router.get('/check-duplicate', async (req, res, next) => {
  try {
    const { title = '', category = '', location = '' } = req.query;
    const words = String(title).split(/\s+/).filter(w => w.length > 2).slice(0, 5).map(escapeRegex);
    if (!words.length) return res.json({ duplicates: [] });
    const q = { status: 'open', $or: words.map(w => ({ title: new RegExp(w, 'i') })) };
    if (category) q.category = String(category);
    if (location) q.location = new RegExp(escapeRegex(location), 'i');
    const duplicates = await Item.find(q).select('title type location date').limit(3);
    res.json({ duplicates });
  } catch (e) { next(e); }
});

router.get('/mine', protect, async (req, res, next) => {
  try { res.json(await Item.find({ owner: req.user.id }).sort({ createdAt: -1 })); }
  catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate('owner', 'name');
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (e) { next(e); }
});

const validators = [
  body('title').trim().notEmpty().withMessage('Item name is required').isLength({ max: 100 }),
  body('type').isIn(['lost', 'found']).withMessage('Type must be lost or found'),
  body('category').isIn(CATEGORIES).withMessage('Choose a valid category'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 1000 }),
  body('location').trim().notEmpty().withMessage('Location is required'),
  body('date').isISO8601().withMessage('A valid date is required')
];

// image is optional; upload runs first so multipart fields are parsed
router.post('/', protect, upload.single('image'), validators, async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(400).json({ message: errors.array()[0].msg });
    }
    const { title, type, category, description, location, date } = req.body;
    const item = await Item.create({
      title, type, category, description, location, date,
      image: req.file ? '/uploads/' + req.file.filename : undefined,
      owner: req.user.id
    });
    res.status(201).json(item);
  } catch (e) { next(e); }
});

// Owner or admin may edit
router.put('/:id', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (String(item.owner) !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'You can only edit your own listings' });
    const { title, category, description, location, date, status } = req.body;
    if (status && !['open', 'claimed', 'resolved'].includes(status))
      return res.status(400).json({ message: 'Invalid status' });
    if (category && !CATEGORIES.includes(category))
      return res.status(400).json({ message: 'Invalid category' });
    Object.entries({ title, category, description, location, date, status })
      .forEach(([k, v]) => { if (v !== undefined) item[k] = v; });
    await item.save();
    res.json(item);
  } catch (e) { next(e); }
});

// Owner or admin may delete (also removes related claims and image)
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (String(item.owner) !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'You can only delete your own listings' });
    await Claim.deleteMany({ item: item._id });
    if (item.image) fs.unlink(path.join(__dirname, '..', item.image), () => {});
    await item.deleteOne();
    res.json({ message: 'Item deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
