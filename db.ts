import mongoose from 'mongoose';
async function connection(){
console.log("connecting...");
await mongoose.connect('mongodb://localhost:27017/khata');
console.log("connected")
}
connection();

import  {Schema,model} from 'mongoose';

const UserSchema=new Schema({
    Username:{type:String,unique:true},
    Password:String
});
const ContentSchema=new Schema({
    Title:String,
    Content:String,
    Link:String,
    tags:String,
    UserId:{type:mongoose.Types.ObjectId}
});
const LinkSchema=new Schema({
    hash:String,
    UserId:{type:mongoose.Types.ObjectId,ref:'User',required:"true",unique:true}
});
export const UserModel=model("User",UserSchema);
export const ContentModel=model("Content",ContentSchema);
export const LinkModel=model("Link",LinkSchema);
// export const ContentModel=new Model(ContentSchema,"")