
const {database} = require('./../config/MongoDB')
const usersCollection = database.collection('users');

const verifyAdmin = async (req, res, next) => {
    const email = req.user.email;
    const query = { email }
    const user = await usersCollection.findOne(query);
    if (!user || user.role !== 'admin') {
        return res.status(403).send({ message: 'you dont have admin access' })
    }
    next();
}

module.exports = verifyAdmin;