const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const authRouter = require('./routers/auth.router');

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors())
app.use('/api/auth', authRouter);

module.exports = app;