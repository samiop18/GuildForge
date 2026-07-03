const mongoose = require('mongoose');
require('dotenv').config()


async function connectDB(){
    try{
        await mongoose.connect(process.env.MONGO_URI);
        console.log("DATABASE CONNECTED SUCCESSFULLY !!!");
    } catch(err){
        console.log(`DB connection ERROR : ${err}`)
    }
}

module.exports = connectDB;