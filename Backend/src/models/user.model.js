const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    name : {
        type : String,
        required : true,
    },
    email : {
        type : String,
        unique : true,
        required : true
    },
    password : {
        type : String,
        required : true,
    },
    gender : {
        type : String,
        enum : ['male','female','others'],
        default : 'male'
    },
    university : {
        type : String
    },
    githubId : {
        type : String,
        unique : true,
        sparse : true,
    }

})

const userModel = mongoose.model('user',userSchema);

module.exports = userModel;
