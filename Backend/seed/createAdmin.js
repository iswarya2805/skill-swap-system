const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const Admin = require("../models/Admin");

mongoose.connect("mongodb://127.0.0.1:27017/skillswap")
.then(async()=>{

    const existingAdmin = await Admin.findOne({
        email:"admin@gmail.com"
    });

    if(existingAdmin){
        console.log("Admin already exists");
        process.exit();
    }


    const hashedPassword = await bcrypt.hash(
        "admin123",
        10
    );


    const admin = await Admin.create({
        name:"Admin",
        email:"admin@gmail.com",
        password:hashedPassword,
        role:"admin"
    });


    console.log("Admin created successfully");
    process.exit();

})
.catch(err=>{
    console.log(err);
});