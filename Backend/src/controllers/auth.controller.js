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
        const { name , email , password , gender} = req.body;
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
            
            gender
            
        })
       
        const token = jwt.sign({
            id : user._id,

        },process.env.JWT_SECRET)
        res.cookie('guildTokens', token, cookieOptions);
        return res.status(201).json({
            message : "USER REGISTERED SUCCESSFULLY !!!",
            user : {
                name : user.name,
                email : user.email
            }
        })

    }
    catch (err) {
        console.log(`REGISTRATION FAILED !!! ${err}`);
    }

}

async function updateSkillMatrix(req , res){
    try {
        const {frontend , backend , aiml , uiux , devops , vibeCoding , university , githubId} = req.body;
        
        const user = await userModel.findByIdAndUpdate(req.user._id , {
            university : university,
            githubId : githubId,
            skillMatrix : {
                frontend : frontend,
                backend : backend,
                aiml : aiml,
                uiux : uiux,
                devops : devops,
                vibeCoding : vibeCoding
            }
        },{
            new : true,
            runValidators: true,
        })
        return res.status(200).json({
            sucess : true,
            message : "SKILL MATRIX UPDATED SUCCESSFULLY !!!",
            name : user.name,
            githubId,
            university,
            skillMatrix: user.skillMatrix
        })
    } catch(err){
        return res.status(400).json({
            sucess : false,
            message : "FAILED TO UPDATE SKILL MATRIX",
        })
    }
}

async function loginUser(req, res) {
    const { email , password } = req.body;

    const isUserExist = await userModel.findOne({
        email
    }).select('+password');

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

const mapQueryToMatrixField = (query) => {
  const normalized = query.toLowerCase().trim();

  // Regex checks for common domain variations
  if (/front\s*end|ui|client/i.test(normalized)) return 'frontend';
  if (/back\s*end|server|api/i.test(normalized)) return 'backend';
  if (/ai|ml|machine\s*learning|data\s*science/i.test(normalized)) return 'aiml';
  if (/ux|design|figma/i.test(normalized)) return 'uiux';
  if (/cloud|devops|aws|docker|kubernetes/i.test(normalized)) return 'devops';

  // Fallback: return as-is if it matches an exact key
  return normalized;
};

async function getUsersByRole(req , res){
    try {
    const { role } = req.query;

    if (!role) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a role search term (e.g., ?role=Frontend dev)',
      });
    }

    // Map flexible user input (e.g., "Frontend dev") to schema field ("frontend")
    const matchedField = mapQueryToMatrixField(role);
    const validFields = ['frontend', 'backend', 'aiml', 'uiux', 'devops'];

    // Check if the mapped role exists in our matrix
    if (!validFields.includes(matchedField)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role search term. Valid domains are: ${validFields.join(', ')}`,
      });
    }

    const fieldPath = `skillMatrix.${matchedField}`;

    // Query MongoDB and sort in Descending order (-1)
    const users = await userModel.find({
      [fieldPath]: { $gt: 0 },
    })
      .select('name email university skillMatrix githubId')
      .sort({ [fieldPath]: -1 });

    return res.status(200).json({
      success: true,
      searchTerm: role,
      mappedRole: matchedField,
      count: users.length,
      data: users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while searching users by role',
      error: error.message,
    });
  }
}

async function getAllUsers(req , res){
    try {
        const users = await userModel.find()
        .select('name email university skillMatrix githubId')
        .sort({name : -1});

        return res.status(200).json({
            sucess : true,
            count : users.length,
            data : users,
        })
    } catch(err){
        return res.status(500).json({
            success : false,
            message : 'Failed to fetch all users',
            error : err,
        })
    }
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

module.exports = { registerUser , loginUser , logoutUser , updateSkillMatrix ,getUsersByRole,getAllUsers};