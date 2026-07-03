const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

require('dotenv').config();

const cookieOptions = {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
};

async function registerUser(req, res) {
    try {
        const { name , email , password , gender , university, githubId} = req.body;
        const isUserExist = await userModel.findOne({
            email,
        })
        if(isUserExist){
            return res.status(400).json({
                message : "USER ALREADY EXISTS !!!",
            })
        }
        const hashedPassword = await bcrypt.hash(password , 10);
        const user = await userModel.create({
            name,
            email,
            password : hashedPassword,
            university,
            gender,
            githubId
        })
       
        const token = jwt.sign({
            id : user._id,

        },process.env.JWT_SECRET)
        res.cookie('guildTokens', token, cookieOptions);
        return res.status(201).json({
            message : "USER REGISTERED SUCCESSFULLY !!!",
            user : {
                name : user.name,
                email : user.email,
                university : user.university,
                githubId : user.githubId
            }
        })

    }
    catch (err) {
        console.log(`REGISTRATION FAILED !!! ${err}`);
    }

}

async function loginUser(req, res) {
    const { email , password } = req.body;

    const isUserExist = await userModel.findOne({
        email
    })

    if(!isUserExist) {
        return res.status(400).json({
            message : "USER DOES NOT EXISTS !!!",
        })
    }
    const isPasswordValid = await bcrypt.compare(password , isUserExist.password);
    if(!isPasswordValid){
        return res.status(400).json({
            message : "INVALID PASSWORD !!!",
        })
    }

    const user = isUserExist;
    const token = jwt.sign({
        id : user._id,
    },process.env.JWT_SECRET)
    res.cookie('guildTokens', token, cookieOptions);

    return res.status(200).json({
        message : "USER LOGGED IN SUCCESSFULLY !!!",
        user : {
            name : user.name,
            email : user.email,
            githubId : user.githubId,
            university : user.university,
            gender : user.gender
        }
    })
}

async function logoutUser(req,res){
    const token = req.cookies.guildTokens;
    if(!token){
        return res.status(400).json({
            message : "USER NOT LOGGED IN !!!",
        })
    }
    res.clearCookie('guildTokens', cookieOptions);
    return res.status(200).json({
        message : "USER LOGGED OUT SUCCESSFULLY !!!",
    })
}

module.exports = { registerUser , loginUser , logoutUser };