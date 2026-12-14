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
        select : false,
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
    },
    avatar : {
        type : String
    },
    skillMatrix : {
        frontend : {
            type : Number,
            default : 0,
            min : [0, 'Skill level cannot be negative'],
            max : [10 , 'Skill level cannot be greater than 10']
        },
        backend : {
            type : Number,
            default : 0,
            min : [0, 'Skill level cannot be negative'],
            max : [10 , 'Skill level cannot be greater than 10']
        },
        aiml : {
            type : Number,
            default : 0,
            min : [0, 'Skill level cannot be negative'],
            max : [10 , 'Skill level cannot be greater than 10']
        },
        uiux : {
            type : Number,
            default : 0,
            min : [0, 'Skill level cannot be negative'],
            max : [10 , 'Skill level cannot be greater than 10']
        },
        devops : {
            type : Number,
            default : 0,
            min : [0, 'Skill level cannot be negative'],
            max : [10 , 'Skill level cannot be greater than 10']
        },
        vibeCoding : {
            type : Number,
            default : 0,
            min : [0, 'Skill level cannot be negative'],
            max : [10 , 'Skill level cannot be greater than 10']
        }
    }

})

const userModel = mongoose.model('user',userSchema);

module.exports = userModel;
