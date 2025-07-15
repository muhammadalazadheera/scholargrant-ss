const express = require('express')
const cors = require('cors')
const morgan = require('morgan')
const { ObjectId } = require('mongodb')
const { client } = require('./config/MongoDB')
require('dotenv').config()
const Auth = require('./middlewares/AuthMiddleware')
const { default: chalk } = require('chalk')
const router = require('./routes/routes')
const adminRoutes = require('./routes/admin')
const commonRoutes = require('./routes/adminModerator')


const app = express();
const port = process.env.PORT || 3000;

app.use(cors())
app.use(express.json())
app.use(morgan('dev'))
app.use(router)
app.use(adminRoutes)
app.use(commonRoutes)


const connectToDB = async () => {
    try {
        await client.connect();
        console.log(chalk.green('🎯 Database successfully connected.'));
    } catch (error) {
        console.log(chalk.red(`🔴 ${error}`))
    }
}

connectToDB().catch(console.dir);

app.get('/', (req, res) => {
    res.send({
        'application_name': 'Express MongoDB Starter',
        'version': '1.0.0',
        'description': 'A simple Express application with MongoDB integration',
        'author': 'Al Azad Heera',
        'license': 'MIT',
    })
})

app.listen(port, () => {
    console.log(`Service is running on port http://localhost:${port}`)
})