const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
    teamname : {
        type : String,
        required : true,
    },
    maxMembers : {
        type : Number,
        default : 5,
        min : [2 , 'Team must have at least 2 members']
    },
    owner : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'user',
        required : true,
    },
    members : [{
        user : {
            type : mongoose.Schema.Types.ObjectId,
            ref : 'user',
            required : true,
        },
        role : {
            type : String,
            enum : ['leader','frontend','backend','ui-ux','devops','others'],
            default : 'others',

        },
        joinedAt : {
            type : Date,
            default : Date.now,
        }
}],
    requirements : [
        {
            role : {
                type : String,
                enum : ['frontend','backend','ui-ux','devops','others'],
                default : 'backend',
            },
        }
    ],
    inviteCode : {
        type : String,
        unique : true,
    }
    
})

teamSchema.pre('save', function (){
    if(!this.inviteCode){
        this.inviteCode = Math.random().toString(36).substring(2 , 8).toUpperCase();
    }
});


const teamModel = mongoose.model('team',teamSchema);

module.exports = teamModel;