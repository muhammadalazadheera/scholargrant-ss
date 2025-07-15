
const {database} = require('../config/MongoDB')
const usersCollection = database.collection('users');

const modMin = async (req, res, next) => {
    const email = req.user.email;
    const query = { email }
    const user = await usersCollection.findOne(query);
    if (!user || !['moderator', 'admin'].includes(user.role)) {
        return res.status(403).send({ message: 'you dont have the access' })
    }
    next();
}

module.exports = modMin;