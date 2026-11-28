require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

const daysAgo = n => new Date(Date.now() - n * 86400000);

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Item.deleteMany(), Claim.deleteMany()]);

  const hash = p => bcrypt.hash(p, 10);
  const [admin, student1, student2] = await User.insertMany([
    { name: 'Campus Admin', email: 'admin@campus.com', password: await hash('admin123'), role: 'admin' },
    { name: 'Demo Student', email: 'user@campus.com', password: await hash('user123') },
    { name: 'Second Student', email: 'student2@campus.com', password: await hash('user123') }
  ]);

  const items = await Item.insertMany([
    { title: 'Black Dell Laptop Bag', type: 'lost', category: 'Bags', description: 'Black backpack with a Dell laptop and charger inside.', location: 'Central Library', date: daysAgo(1), owner: student1._id },
    { title: 'Blue Water Bottle', type: 'found', category: 'Accessories', description: 'Blue steel bottle with a sticker of a mountain.', location: 'Canteen', date: daysAgo(2), owner: student2._id },
    { title: 'Student ID Card', type: 'found', category: 'ID & Cards', description: 'Sai University ID card found near the main gate.', location: 'Main Gate', date: daysAgo(2), owner: admin._id },
    { title: 'Casio Scientific Calculator', type: 'lost', category: 'Electronics', description: 'Casio fx-991 calculator with initials A.K. on the back.', location: 'Block A, Room 204', date: daysAgo(3), owner: student1._id },
    { title: 'Bike Keys with Red Keychain', type: 'found', category: 'Keys', description: 'Two keys on a red keychain, found in the parking area.', location: 'Parking Lot', date: daysAgo(3), owner: student2._id },
    { title: 'Data Structures Notebook', type: 'lost', category: 'Books & Stationery', description: 'Green spiral notebook with DSA notes.', location: 'Block B, Seminar Hall', date: daysAgo(4), owner: student1._id },
    { title: 'Grey Hoodie', type: 'found', category: 'Clothing', description: 'Grey zip hoodie left on a bench.', location: 'Sports Ground', date: daysAgo(5), owner: admin._id },
    { title: 'Wireless Earbuds Case', type: 'lost', category: 'Electronics', description: 'White earbuds charging case, scratch on the lid.', location: 'Computer Lab 2', date: daysAgo(5), owner: student2._id },
    { title: 'Silver Wrist Watch', type: 'found', category: 'Accessories', description: 'Silver analog watch with a leather strap.', location: 'Central Library', date: daysAgo(6), owner: admin._id },
    { title: 'Black Umbrella', type: 'lost', category: 'Other', description: 'Large black umbrella with a wooden handle.', location: 'Canteen', date: daysAgo(7), owner: student1._id },
    { title: 'Prescription Glasses', type: 'found', category: 'Accessories', description: 'Black-frame glasses in a brown case.', location: 'Block A, Room 101', date: daysAgo(8), owner: student2._id },
    { title: 'USB Pen Drive 32GB', type: 'lost', category: 'Electronics', description: 'Red SanDisk 32GB pen drive with project files.', location: 'Computer Lab 1', date: daysAgo(9), owner: student1._id }
  ]);

  await Claim.create({ item: items[1]._id, claimant: student1._id, message: 'This is my bottle, it has a mountain sticker and a dent near the cap.' });

  console.log(`Seeded ${items.length} items.`);
  console.log('Admin:   admin@campus.com / admin123');
  console.log('Student: user@campus.com / user123');
  console.log('Student: student2@campus.com / user123');
  await mongoose.disconnect();
})().catch(e => { console.error(e); process.exit(1); });
