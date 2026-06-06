const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const multer = require("multer");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/uploads", express.static("uploads"));

const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, "uploads");

    },

    filename: (req, file, cb) => {

        cb(
            null,
            Date.now() + path.extname(file.originalname)
        );

    }

});

const upload = multer({ storage });


mongoose.connect("mongodb://127.0.0.1:27017/socialapp")
.then(()=>console.log("MongoDB Connected"));

/* USER MODEL */

const User = mongoose.model("User",{

    username:String,
    password:String

});

/* POST MODEL */

const Post = mongoose.model("Post",{

    username:String,
    content:String,
    image:String,
    likes:Number

});

/* SIGNUP */

app.post("/signup", async(req,res)=>{

    const existingUser =
    await User.findOne({
        username:req.body.username
    });

    if(existingUser){

        return res.json({
            message:"User Already Exists"
        });

    }

    const user = new User(req.body);

    await user.save();

    res.json({
        message:"Signup Successful"
    });

});

/* LOGIN */

app.post("/login", async(req,res)=>{

    const user = await User.findOne({

        username:req.body.username,
        password:req.body.password

    });

    if(user){

        res.json({
            success:true
        });

    }
    else{

        res.json({
            success:false
        });

    }

});

/* CREATE POST */

app.post(
    "/posts",
    upload.single("image"),
    async(req,res)=>{

    const post = new Post({

        username:req.body.username,

        content:req.body.content,

        image:req.file
        ? "http://localhost:5000/uploads/" + req.file.filename
        : "",

        likes:0

    });

    await post.save();

    res.json(post);

});

/* GET POSTS */

app.get("/posts", async(req,res)=>{

    const posts = await Post.find();

    res.json(posts);

});

/* LIKE */

app.put("/like/:id", async(req,res)=>{

    const post =
    await Post.findById(req.params.id);

    post.likes += 1;

    await post.save();

    res.json(post);

});

/* DELETE POST */

app.delete("/posts/:id", async(req,res)=>{

    await Post.findByIdAndDelete(req.params.id);

    res.json({
        message:"Post Deleted"
    });

});

/* EDIT POST */

app.put("/posts/:id", async(req,res)=>{

    const post =
    await Post.findById(req.params.id);

    post.content = req.body.content;

    await post.save();

    res.json(post);

});



app.listen(5000, ()=>{

    console.log("Server Running On Port 5000");

});