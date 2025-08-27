/**
 * COMMON FOR ADMIN AND MODERATOR
 */

const express = require('express')
const modmin = express.Router();
const { database } = require('./../config/MongoDB');
const Auth = require('../middlewares/AuthMiddleware');
const modMin = require('../middlewares/modMin');
const { ObjectId } = require('mongodb')

modmin.get('/dashboard-stats', async (req, res) => {
  // Total Number of Scholarships
  const totalScholarships = await database.collection('scholarships').countDocuments();
  // Total Applied Scholarships
  const totalAppliedScholarships = await database.collection('applications').countDocuments();
  // Total Approved Scholarships
  const totalApprovedScholarships = await database.collection('applications').countDocuments({ status: 'completed' });
  // Total Pending Applications
  const totalPendingApplications = await database.collection('applications').countDocuments({ status: 'pending' });

  // Calculate last 7 days
  const today = new Date();
  today.setHours(23, 59, 59, 999); // end of today

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(today.getDate() - 6); // last 7 days including today
  sevenDaysAgo.setHours(0, 0, 0, 0); // start of that day

  // Aggregate applications
  const dailyApplicationsRaw = await database.collection('applications').aggregate([
    // Convert appliedAt to Date if it's stored as string
    {
      $addFields: { appliedAtDate: { $toDate: "$appliedAt" } }
    },
    // Filter last 7 days
    {
      $match: {
        appliedAtDate: { $gte: sevenDaysAgo, $lte: today }
      }
    },
    // Group by day (timezone can be adjusted)
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$appliedAtDate", timezone: "Asia/Dhaka" } },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]).toArray();

  // Fill missing days with 0
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }

  const dailyApplications = days.map(day => {
    const found = dailyApplicationsRaw.find(d => d._id === day);
    return { date: day, count: found ? found.count : 0 };
  });

  console.log(dailyApplications);

  // Latest 5 pending applications
  const latestPendingApplications = await database.collection('applications').find({ status: 'pending' }).sort({ appliedAt: -1 }).limit(5).toArray();
  // Latest 5 pending reviews
  const latestPendingReviews = await database.collection('reviews').find().limit(5).toArray();

  res.status(200).json({
    totalScholarships,
    totalAppliedScholarships,
    totalApprovedScholarships,
    latestPendingApplications,
    latestPendingReviews,
    dailyApplications,
    totalPendingApplications
  });
});

modmin.get('/get-feedback/:id', Auth, modMin, async (req, res) => {
  const applicationId = req.params.id;
  const collection = database.collection('feedback');
  const result = await collection.find({ applicationId }).toArray();
  res.status(200).json(result);
})

modmin.put('/change-application-status', Auth, modMin, async (req, res) => {
  const { id, status } = req.body;

  try {
    const collection = database.collection('applications');

    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Application not found.' });
    }

    res.json({
      message: 'Status updated successfully.',
      result,
    });
  } catch (error) {
    console.error('Update error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
});


modmin.post('/add-feedback', Auth, modMin, async (req, res) => {
  const feedbackCollection = database.collection('feedback');
  const data = req.body;
  const result = await feedbackCollection.insertOne(data);
  res.status(201).json({ message: 'Scholarship added successfully', id: result.insertedId });
})

// POST: Add scholarship
modmin.post('/add-scholarship', Auth, modMin, async (req, res) => {
  const scholarshipsCollection = database.collection('scholarships')
  try {
    const data = req.body;

    // Optional: validate required fields
    const requiredFields = [
      'scholarshipName', 'universityName', 'universityImage',
      'country', 'city', 'worldRank', 'subjectCategory',
      'scholarshipCategory', 'degree', 'applicationFees',
      'serviceCharge', 'deadline', 'postDate', 'postedBy'
    ];

    for (const field of requiredFields) {
      if (!data[field]) {
        return res.status(400).json({ message: `${field} is required.` });
      }
    }

    const result = await scholarshipsCollection.insertOne(data);
    res.status(201).json({ message: 'Scholarship added successfully', id: result.insertedId });
  } catch (err) {
    console.error('Error adding scholarship:', err);
    res.status(500).json({ message: 'Failed to add scholarship' });
  }
});

// UPDATE a scholarship
modmin.put('/edit-scholarship/:id', Auth, modMin, async (req, res) => {
  try {
    const collection = database.collection('scholarships');

    const scholarshipId = req.params.id;
    const updatedData = req.body;

    // Ensure fields are cleaned (optional validation step)
    const allowedFields = [
      'scholarshipName',
      'universityName',
      'universityImage',
      'country',
      'city',
      'worldRank',
      'subjectCategory',
      'scholarshipCategory',
      'degree',
      'tuitionFees',
      'applicationFees',
      'serviceCharge',
      'deadline',
      'postDate',
      'postedBy'
    ];

    const filteredData = {};
    allowedFields.forEach(field => {
      if (field in updatedData) {
        filteredData[field] = updatedData[field];
      }
    });

    const result = await collection.updateOne(
      { _id: new ObjectId(scholarshipId) },
      { $set: filteredData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'Scholarship not found.' });
    }

    res.json({ message: 'Scholarship updated successfully.' });
  } catch (error) {
    console.error('Error updating scholarship:', error);
    res.status(500).json({ message: 'Server error while updating scholarship.' });
  }
});

// DELETE a scholarship
modmin.delete('/delete-scholarship/:id', Auth, modMin, async (req, res) => {
  try {
    const collection = database.collection('scholarships');

    const scholarshipId = req.params.id;

    const result = await collection.deleteOne({ _id: new ObjectId(scholarshipId) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Scholarship not found.' });
    }

    res.json({ message: 'Scholarship deleted successfully.' });
  } catch (error) {
    console.error('Error deleting scholarship:', error);
    res.status(500).json({ message: 'Server error while deleting scholarship.' });
  }
});


module.exports = modmin;