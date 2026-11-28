const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const { protect } = require('../middleware/auth');

// Submit a claim
router.post('/', protect, [
  body('itemId').notEmpty().withMessage('itemId is required'),
  body('message').trim().notEmpty().withMessage('Please explain why this item is yours').isLength({ max: 500 })
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const item = await Item.findById(req.body.itemId);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (String(item.owner) === req.user.id) return res.status(400).json({ message: 'You cannot claim your own listing' });
    if (item.status !== 'open') return res.status(400).json({ message: 'This item is no longer open for claims' });
    if (await Claim.findOne({ item: item._id, claimant: req.user.id }))
      return res.status(409).json({ message: 'You have already claimed this item' });
    const claim = await Claim.create({ item: item._id, claimant: req.user.id, message: req.body.message });
    res.status(201).json(claim);
  } catch (e) { next(e); }
});

// Claims I submitted
router.get('/mine', protect, async (req, res, next) => {
  try {
    res.json(await Claim.find({ claimant: req.user.id }).populate('item', 'title type status').sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});

// Claims received on my listings
router.get('/received', protect, async (req, res, next) => {
  try {
    const mine = await Item.find({ owner: req.user.id }).select('_id');
    res.json(await Claim.find({ item: { $in: mine.map(i => i._id) } })
      .populate('item', 'title type status').populate('claimant', 'name email').sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});

// Approve or reject (item owner or admin)
router.put('/:id/status', protect, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status))
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    const claim = await Claim.findById(req.params.id);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    const item = await Item.findById(claim.item);
    if (!item) return res.status(404).json({ message: 'Item no longer exists' });
    if (String(item.owner) !== req.user.id && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Only the listing owner or an admin can review claims' });
    claim.status = status;
    await claim.save();
    if (status === 'approved') {
      item.status = 'claimed';
      await item.save();
      await Claim.updateMany({ item: item._id, _id: { $ne: claim._id }, status: 'pending' }, { status: 'rejected' });
    }
    res.json(claim);
  } catch (e) { next(e); }
});

module.exports = router;
