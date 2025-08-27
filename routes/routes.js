/**
 * GENERAL ROUTES
 */

const express = require('express');
const router = express.Router();
const { database } = require('./../config/MongoDB');
const Auth = require('../middlewares/AuthMiddleware');
const usersCollection = database.collection('users');
const { ObjectId } = require('mongodb')
const stripe = require('stripe')(process.env.STRIPE_SEC_KEY);

router.get('/user-stat/:email', async(req, res) => {
  try {
    const studentEmail = req.params.email;
    // Total Applied Scholarships of a user
    const totalAppliedScholarships = await database.collection('applications').countDocuments({ studentEmail });
    // Total Approved Scholarships of a user
    const totalCompletedScholarships = await database.collection('applications').countDocuments({ studentEmail, status: 'completed' });
    // Total Processing Scholarships of a user
    const totalProcessingScholarships = await database.collection('applications').countDocuments({ studentEmail, status: 'processing' });
    // Total Pending Scholarships of a user
    const totalPendingScholarships = await database.collection('applications').countDocuments({ studentEmail, status: 'pending' });
    // Latest 5 Applied Scholarships of a user
    const latestAppliedScholarships = await database.collection('applications').find({ studentEmail }).sort({ postDate: -1 }).limit(5).toArray();

    res.status(200).json({
      totalAppliedScholarships,
      totalCompletedScholarships,
      totalPendingScholarships,
      totalProcessingScholarships,
      latestAppliedScholarships
    });
  } catch (error) {
    console.error("Error fetching user stats:", error);
    res.status(500).json({ message: `Server error ${error.message}` });
  }
})

router.get('/scholarship-reviews/:id', Auth, async (req, res) => {
  try {
    const scholarshipId = req.params.id;
    const collection = database.collection("reviews");
    const result = await collection.find({ scholarshipId }).toArray();
    console.log(result)

    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching applications:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get('/my-reviews', Auth, async (req, res) => {
  try {
    const userEmail = req.user.email;

    const collection = database.collection("reviews");
    const result = await collection.find({ userEmail }).toArray();

    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching applications:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.put('/edit-review/:id', Auth, async (req, res) => {
  try {
    const id = req.params.id;
    const updateData = req.body;

    const applicationCollection = database.collection('reviews');

    const result = await applicationCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.status(200).json({ message: 'Application updated successfully' });
  } catch (error) {
    console.error('Error updating application:', error);
    res.status(500).json({ message: 'Server error while updating application' });
  }
});

router.put('/edit-application/:id', Auth, async (req, res) => {
  try {
    const id = req.params.id;
    const updateData = req.body;
    console.log(id, updateData)

    const applicationCollection = database.collection('applications');

    const result = await applicationCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.status(200).json({ message: 'Application updated successfully' });
  } catch (error) {
    console.error('Error updating application:', error);
    res.status(500).json({ message: 'Server error while updating application' });
  }
});

router.delete('/delete-review/:id', Auth, async (req, res) => {
  try {
    const reviewCollection = database.collection('reviews');
    const id = req.params.id;
    console.log(id)

    const result = await reviewCollection.deleteOne({ _id: new ObjectId(id) });
    console.log(result)

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Review not found' });
    }

    res.status(200).json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ message: 'Server error while deleting review' });
  }
});


router.delete('/delete-application/:id', Auth, async (req, res) => {
  try {
    const reviewCollection = database.collection('applications');
    const id = req.params.id;
    console.log(id)

    const result = await reviewCollection.deleteOne({ _id: new ObjectId(id) });
    console.log(result)

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Review not found' });
    }

    res.status(200).json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ message: 'Server error while deleting review' });
  }
});


router.post('/add-review', Auth, async (req, res) => {
  try {
    const reviewData = req.body;

    if (!reviewData.scholarshipName || !reviewData.scholarshipId || !reviewData.userEmail) {
      return res.status(400).json({ message: 'Missing required fields.' });
    }

    const reviewCollection = database.collection('reviews');
    const result = await reviewCollection.insertOne(reviewData);

    res.status(201).json({
      message: 'Review added successfully',
      insertedId: result.insertedId,
    });
  } catch (error) {
    console.error('Error adding review:', error);
    res.status(500).json({ message: 'Server error while adding review' });
  }
});



router.get('/my-applications', Auth, async (req, res) => {
  try {
    const studentEmail = req.user.email;

    const collection = database.collection("applications");
    const result = await collection.find({ studentEmail }).toArray();

    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching applications:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get('/all-scholarships', Auth, async (req, res) => {
  try {

    const collection = database.collection("scholarships");
    const result = await collection.find().toArray();

    res.status(200).json(result);
  } catch (error) {
    console.error("Error fetching applications:", error);
    res.status(500).json({ message: "Server error" });
  }
});


router.post("/apply-scholarship", Auth, async (req, res) => {
  try {
    const {
      photo,
      phone,
      address,
      gender,
      applyingDegree,
      sscResult,
      hscResult,
      studyGap,
      scholarshipName,
      universityName,
      scholarshipCategory,
      subjectCategory,
      scholarshipId,
      studentName,
      studentEmail,
      studentId,
      appliedAt,
      status,
    } = req.body;

    const application = {
      photo,
      phone,
      address,
      gender,
      applyingDegree,
      sscResult,
      hscResult,
      studyGap,
      scholarshipName,
      universityName,
      scholarshipCategory,
      subjectCategory,
      scholarshipId,
      studentName,
      studentEmail,
      studentId,
      appliedAt: appliedAt || new Date(),
      status: status || "pending",
    };

    const collection = database.collection("applications");
    await collection.insertOne(application);

    res.json({ success: true, message: "Application submitted successfully." });
  } catch (err) {
    console.error("Application error:", err);
    res.status(500).json({ success: false, message: "Server error." });
  }
});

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

router.get('/user-role', Auth, async (req, res) => {
  const email = req.user.email;
  const query = { email };
  const user = await usersCollection.findOne(query)
  res.send({
    status: 200,
    role: user.role
  })
})

router.get('/user-id', Auth, async (req, res) => {
  const email = req.user.email;
  const query = { email };
  const user = await usersCollection.findOne(query)
  res.send({
    status: 200,
    id: user._id
  })
})

// GET all scholarships
router.get('/scholarships', Auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";
    const skip = (page - 1) * limit;

    // Search across multiple fields
    const query = search
      ? {
        $or: [
          { scholarshipName: { $regex: search, $options: 'i' } },
          { universityName: { $regex: search, $options: 'i' } },
          { country: { $regex: search, $options: 'i' } },
          { degree: { $regex: search, $options: 'i' } }
        ]
      }
      : {};

    const collection = database.collection('scholarships');

    const total = await collection.countDocuments(query);
    const scholarships = await collection
      .find(query)
      .skip(skip)
      .limit(limit)
      .toArray();

    const totalPages = Math.ceil(total / limit);

    res.json({
      scholarships,
      total,
      totalPages,
      currentPage: page
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching scholarships', error: err });
  }
});

router.get('/scholarship/:id', Auth, async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid scholarship ID' });
    }

    const collection = database.collection('scholarships');
    const scholarship = await collection.findOne({ _id: new ObjectId(id) });

    if (!scholarship) {
      return res.status(404).json({ message: 'Scholarship not found' });
    }

    res.json(scholarship);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching scholarship details', error: err });
  }
});

// POST /create-payment-intent
router.post('/create-payment-intent', async (req, res) => {
  const { amount } = req.body; // amount in USD
  console.log(amount)
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: parseInt(amount * 100), // Stripe uses cents
      currency: "usd",
      payment_method_types: ["card"]
    });

    res.send({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
});



// GET Top 6 scholarships with lowest applicationFees and latest postDate
router.get('/top-scholarships', async (req, res) => {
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