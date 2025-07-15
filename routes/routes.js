/**
 * GENERAL ROUTES
 */

const express = require('express');
const router = express.Router();
const {database} = require('./../config/MongoDB');
const Auth = require('../middlewares/AuthMiddleware');
const usersCollection = database.collection('users');

router.post('/users', async (req, res) => {
    const email = req.body.email;
    const userExists = await usersCollection.findOne({ email })
    if (userExists) {
        return res.status(200).send({ message: 'User already exists', inserted: false });
    }
    const user = req.body;
    const result = await usersCollection.insertOne(user);
    res.send(result);
});

router.get('/user-role', Auth, async(req, res) => {
    const email = req.user.email;
    const query = {email};
    const user = await usersCollection.findOne(query)
    res.send({
        status: 200,
        role: user.role
    })
})

// GET all scholarships
router.get('/scholarships', Auth, async (req, res) => {
  try {
    const scholarships = await database.collection('scholarships').find().toArray();
    res.json(scholarships);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching scholarships', error: err });
  }
});

// GET Top 6 scholarships with lowest applicationFees and latest postDate
router.get('/top-scholarships', Auth, async (req, res) => {
  try {
    const collection = database.collection('scholarships');

    const scholarships = await collection
      .find({})
      .sort({ applicationFees: 1, postDate: -1 }) // ascending fee, descending date
      .limit(6)
      .toArray();

    res.json(scholarships);
  } catch (error) {
    console.error('Error fetching top scholarships:', error);
    res.status(500).json({ message: 'Server error while fetching scholarships' });
  }
});

module.exports = router;