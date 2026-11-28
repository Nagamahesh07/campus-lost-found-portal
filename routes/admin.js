const router = require('express').Router();
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);   // every admin route needs a valid admin token

router.get('/stats', async (req, res, next) => {
  try {
    const [users, items, lost, found, resolved, pending, approved, rejected, byCategory] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Item.countDocuments({ type: 'lost' }),
      Item.countDocuments({ type: 'found' }),
      Item.countDocuments({ status: 'resolved' }),
      Claim.countDocuments({ status: 'pending' }),
      Claim.countDocuments({ status: 'approved' }),
      Claim.countDocuments({ status: 'rejected' }),
      Item.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }])
    ]);
    res.json({ users, items, lost, found, resolved, claims: { pending, approved, rejected }, byCategory });
  } catch (e) { next(e); }
});

router.get('/claims', async (req, res, next) => {
  try {
    res.json(await Claim.find().populate('item', 'title type status').populate('claimant', 'name email').sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});

module.exports = router;
