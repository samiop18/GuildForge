const teamModel = require('../models/team.model');

async function createTeam(req ,res){
    try {
        const {teamname , maxMembers , requirements} = req.body;

        const team  = await teamModel.create({
            teamname: teamname , 
            maxMembers : maxMembers || 5,
            owner : req.user.id,
            members : [
                {
                    user : req.user._id,
                    role : 'leader',
                },
            ],
            requirements: requirements ? requirements.map(r => ({ role: r })) : [],
        })
        return res.status(201).json({
            success : true,
            requirements,
            data : team,
        });
    }
    catch (err) {
        return res.status(400).json({
            success : false,
            message :  `ERROR : ${err}`,
        })
    }
}

async function joinTeamByCode(req, res){
    try {
        const {inviteCode , role} = req.body;

        const team = await teamModel.findOne({
            inviteCode,
        })
        if(!team){
            return res.status(400).json({
                success : false,
                message : 'TEAM NOT FOUND !!!'
            })
        }
        if(team.members.length >= team.maxMembers){
            return res.status(400).json({
                sucess : false,
                message : `This squad is FULL ! Max capacity reached (${team.maxMembers})`
            })
        }

        const isAlreadyMember = team.members.some(
            (m) => m.user.toString() === req.user._id.toString()
        );
        if(isAlreadyMember){
            return res.status(400).json({
                success : false,
                message : 'You are already a member of this team.',
            })
        }
        team.members.push({
            user : req.user._id,
            role : role,
        })
         await team.save();
         return res.status(200).json({
            success : true,
            message : 'You have joined the team successfully.',
         })
        
    } catch(err){
        return res.status(400).json({
            success : false,
            message : `ERROR : ${err}`,
        })
    }
}

async function getTeamsCreatedByMe(req , res){
    try {
        const userId = req.user._id;

        const teams = await teamModel.find({
            owner : userId
        })
        .populate('owner' , 'name email')
        .populate('members.user' , 'name email');

        return res.status(200).json({
            success : true,
            data : teams,
        })
    }
    catch(err){
        return res.status(400).json({
            sucess : false,
            message : 'FALIED TO FETCH TEAMS',
            err
        })
    }
}

async function getTeamsByMember(req, res){
    try {
        const userId = req.user._id

        const teams = await teamModel.find({
            'members.user' : userId,
            owner : {$ne : userId},
        })
        .populate('owner','name email avatar')
        .populate('members.user' , 'name email avatar university');

        return res.status(200).json({
            sucess : true,
            data : teams,
        })
    }
    catch(err){
        return res.status(400).json({
            sucess : false,
            message : 'FAILED TO FETCH TEAMS',
            err,
        })
    }
}


async function getAllTeams(req,res){
    try {
        const allTeams = await teamModel.find()
        .populate('owner' , 'name email avatar')
        .populate('members.user' , 'name email avatar university')
        .sort({name : -1});

        return res.status(200).json({
            sucess : true,
            count : allTeams.length,
            data : allTeams,
        })
    }catch(err){
        return res.status(500).json({
            success : false,
            message : 'Failed to fetch all teams',
            error : err,
        })
    }
}

module.exports = { createTeam , joinTeamByCode , getTeamsCreatedByMe , getTeamsByMember , getAllTeams};