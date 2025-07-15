/**
 * ONLY FOR ADMINS
 */

const admin = require('../config/Firebase');
const express = require('express');
const verifyAdmin = require('../middlewares/verifyAdmin');
const Auth = require('../middlewares/AuthMiddleware');
const adminRoutes = express.Router();
const {database} = require('./../config/MongoDB');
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
})

module.exports = adminRoutes;