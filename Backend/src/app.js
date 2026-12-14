const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const authRouter = require('./routers/auth.router');
const teamRouter = require('../src/routers/team.router')

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: 'http://localhost:5173', // Adjust this to your frontend URL if different
    credentials: true,
}));


app.use('/api/auth', authRouter);
app.use('/api/team',teamRouter);

module.exports = app;