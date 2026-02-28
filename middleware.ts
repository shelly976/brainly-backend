
import type { NextFunction, Request, Response } from "express";
import jwt from 'jsonwebtoken';
import { Secreat_Key as jwt_secret } from './config.js';
import { UserModel } from "./db.js";
import mongoose from "mongoose";

export const usermiddleware=(req:Request,res:Response,next:NextFunction)=>{
    const header=req.headers['authorization'];
    //@ts-ignore
    const decoded=jwt.verify(header,jwt_secret);
    if(decoded.ID){
         req.userID=decoded.ID;
        next();
        //@ts-ignore
    }else{
        res.status(403).send({
            massage:"You are not logged in"
        })
    }
}