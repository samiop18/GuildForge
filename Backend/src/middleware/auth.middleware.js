const jwt = require('jsonwebtoken');

const User = require('../models/user.model');

async function protect (req, res , next){
    try {
        const token = req.cookies?.guildTokens;

        if(!token){
            return res.status(401).json({
                success : false,
                message : 'Access DENIED  !!!'
            })
        }

        const decoded = jwt.verify(token , process.env.JWT_SECRET);

        req.user = await User.findById(decoded.id);

        if(!req.user){
            return res.status(401).json({
                success : false,
                message : 'User no longer exists',
            })
        }
        next();
    } catch(err){
        return res.status(401).json({
            sucess : false,
            message : 'Authentication failed'
        })
    }
}

module.exports = { protect };
