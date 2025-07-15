/**
 * ONLY FOR ADMINS
 */

const express = require('express');
const verifyAdmin = require('../middlewares/verifyAdmin');
const Auth = require('../middlewares/AuthMiddleware');
const adminRoutes = express.Router();
const { database } = require('./../config/MongoDB');
const usersCollection = database.collection('users');

adminRoutes.get('/users', Auth, verifyAdmin, async (req, res) => {
    try {
        const cursor = usersCollection.find();
        const users = await cursor.toArray();
        res.status(200).json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ message: 'Failed to fetch users', error: error.message });
    }
});

adminRoutes.put('/change-role', Auth, verifyAdmin, async (req, res) => {
    const { email, role } = req.body;
    try {
        const result = await usersCollection.findOneAndUpdate(
            { email },
            { $set: { role } },
            { returnDocument: 'after' }
        )

        if (!result) {
            return res.status(404).json({ message: 'User not found.' });
        }

        res.json({
            message: 'User role updated successfully.',
            user: result,
        });
    } catch (error) {
        console.error('Update error:', err);
        res.status(500).json({ message: 'Internal server error.' });
    }
});

adminRoutes.delete('/delete-user', Auth, verifyAdmin, async (req, res) => {
    const email = req.body.email;

    if (!email) {
        return res.status(400).json({ message: 'Email is required.' });
    }

    try {
        const result = usersCollection.deleteOne({ email });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }

        res.json({ message: 'User deleted successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Internal server error.' });
    }
})

module.exports = adminRoutes;