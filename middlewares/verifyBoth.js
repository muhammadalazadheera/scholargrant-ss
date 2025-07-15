
const {database} = require('../config/MongoDB')
const usersCollection = database.collection('users');

const verifyModerator = async (req, res, next) => {
    const email = req.user.email;
    const query = { email }
    const user = await usersCollection.findOne(query);
    if (!user || user.role !== 'moderator' || user.role !== 'moderator') {
        return res.status(403).send({ message: 'you dont have the access' })
    }
    next();
}

module.exports = verifyAdmin;