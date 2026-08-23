const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");


const adminMiddleware = async(req,res,next)=>{

    try{

        const token = req.headers.authorization;


        if(!token){

            return res.status(401).json({
                message:"No token provided"
            });

        }


        // Remove Bearer
        const tokenValue = token.split(" ")[1];


        const decoded = jwt.verify(
            tokenValue,
            process.env.JWT_SECRET
        );


        const admin = await Admin.findById(decoded.id);


        if(!admin){

            return res.status(401).json({
                message:"Admin not found"
            });

        }


        if(admin.role !== "admin"){

            return res.status(403).json({
                message:"Access denied"
            });

        }


        req.admin = admin;


        next();


    }catch(error){

        res.status(401).json({
            message:"Invalid token"
        });

    }

};


module.exports = adminMiddleware;