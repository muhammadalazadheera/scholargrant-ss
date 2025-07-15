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

module.exports = router;