import express from 'express';
const app=express();
import {random} from './utils.js';
app.use(express.json());
import jwt from 'jsonwebtoken';
import { Secreat_Key as jwt_secret } from './config.js';
import {UserModel,ContentModel} from './db.js';
app.use(express.json());
import { usermiddleware } from './middleware.js';
import { LinkModel } from './db.js';
import cors from "cors";

app.use(cors({
  origin: 'http://localhost:5173', // allow frontend origin
  credentials: true                // if you need cookies/auth
}));

app.post('/api/vi/signup',async (req,res)=>{
    const {username,password}=req.body;
    try{
    await UserModel.create({
        Username:username,
        Password:password
    });
 res.status(200).json({
        message:"You Signed In"
    });
}catch(e){
    res.status(403).json({
        message:"User Already Exists",
    });
}
})
app.post('/api/vi/signin',async (req,res)=>{
    const {username,password}=req.body;
    const FindUser=await UserModel.findOne({
        Username:username,
        Password:password
    });
    if(FindUser){
        const token=jwt.sign({
            ID:FindUser._id,
        },jwt_secret);
        res.json({
        Token:token
    });
    // res.status(200).json({message:"You signed In"});
    }else{
        res.status(403).send("USER NOT FOUND ");
    }
});
app.get('/api/vi/content',usermiddleware, async (req, res) => {
    //@ts-ignore
    const userID = req.userID;
    const content = await ContentModel.findOne({
        UserId: userID
    });
    res.json({
        Content:content?.Content
    });
});
app.post('/api/vi/content',usermiddleware,async (req,res)=>{
    const UserId=req.userID;
    const {Title,Content,Link,tags}=req.body;
    const content=await  ContentModel.create({
        Title:Title,
        Content:Content,
        Link:Link,
        tags:tags,
        UserId:UserId
    });
    res.json({
        message:"content uploaded",_id:content._id
    });
});
app.get('/api/vi/content',usermiddleware,async (req,res)=>{
    //@ts-ignore
    const userID=req.userID;
    const content=await ContentModel.findOne({
        UserId:userID
    });
    res.json({
        Content:content?.tags
    })
})
app.delete('/api/vi/content',usermiddleware,async (req,res)=>{
    //@ts-ignore
    const userid=req.userID;
    const contentID=req.body.ContentId;
    try{
    await ContentModel.deleteOne({_id:contentID,  UserId: userid });
    res.status(200).json("Delete succeeded");    
   }catch(e){
    res.status(403).json({
        message:"Trying to delete a doc you don’t own"
    });
   }

})
app.post('/api/vi/brain/share',usermiddleware, async (req, res) => {
    const isshare=req.body.isshare;
    const userId=req.userID;
    const existinglink=await LinkModel.findOne({
        UserId:userId
    });
    if(isshare){
     if(existinglink){
        res.json({
            hash:existinglink.hash
        });
        return;
    }
    const hash=random(10);
    await LinkModel.create({UserId:userId,hash});
    res.json({hash});
    }else{
        await LinkModel.deleteOne({UserId:userId});
        res.json({
            message:"Link removed"
        });
        return ;
    }
});
app.put('/api/vi/brain/update',usermiddleware,async (req,res)=>{
   const {Title,Content,Link,tags,id}=req.body;
    await  ContentModel.updateOne({_id:id},{
        Title:Title,
        Content:Content,
        Link:Link,
        tags:tags
    });
    console.log(id);
    res.json({
        message:"content updated",
    });
})
app.get('/api/vi/brain/:shareLink',usermiddleware,async(req,res)=>{
    const userID = req.userID;
    const hash=req.params.shareLink;
    const link=await LinkModel.findOne({hash:hash});
    if(link){
        const content=await ContentModel.findOne({UserId:link.UserId});
        res.json(content);
    }else{
        res.json({message:"Incorrect shareLink"});
    }
})

app.listen(3000);
