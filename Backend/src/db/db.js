const mongoose = require('mongoose');
require('dotenv').config()
const dns = require('dns');

// Workaround for Node.js DNS resolution issues on Windows with SRV records
dns.setServers(['8.8.8.8', '8.8.4.4']);

async function connectDB(){
    try{
        await mongoose.connect(process.env.MONGO_URI);
        console.log("DATABASE CONNECTED SUCCESSFULLY !!!");
    } catch(err){
        console.log(`DB connection ERROR : ${err}`)
    }
}

module.exports = connectDB;