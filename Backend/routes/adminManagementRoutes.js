const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Tutorial = require("../models/Tutorial");
const Swap = require("../models/SwapRequest");
const Rating = require("../models/Rating");


// Get all users
router.get("/users", async(req,res)=>{

    try{

        const users = await User.find();

        res.json(users);

    }catch(error){

        res.status(500).json({
            message:error.message
        });

    }

});


// Delete user

router.delete("/users/:id", async(req,res)=>{

    try{

        await User.findByIdAndDelete(req.params.id);

        res.json({
            message:"User deleted"
        });


    }catch(error){

        res.status(500).json({
            message:error.message
        });

    }

});



// Get all tutorials

router.get("/tutorials",async(req,res)=>{

try{

const tutorials=await Tutorial.find()



res.json(tutorials);


}catch(error){

res.status(500).json({
message:error.message
})

}

});




// Delete tutorial

router.delete("/tutorials/:id",async(req,res)=>{


try{

await Tutorial.findByIdAndDelete(req.params.id);


res.json({
message:"Tutorial deleted"
});


}catch(error){

res.status(500).json({
message:error.message
})

}


});




// Get all swaps

router.get("/swaps",async(req,res)=>{

try{


const swaps = await Swap.find()

.populate("sender","name email")

.populate("receiver","name email");


res.json(swaps);


}catch(error){

res.status(500).json({
message:error.message
})

}

});





// Get all reviews

router.get("/reviews",async(req,res)=>{

try{


const reviews = await Rating.find()

.populate("reviewer","name email")

.populate("reviewedUser","name email")

.populate("swap");


res.json(reviews);


}catch(error){

res.status(500).json({
message:error.message
})

}


});


router.get("/stats", async(req,res)=>{

try{

const userCount = await User.countDocuments();

const swapCount = await SwapRequest.countDocuments();

const tutorialCount = await Tutorial.countDocuments();

const reviewCount = await Rating.countDocuments();


res.json({

users:userCount,

swaps:swapCount,

tutorials:tutorialCount,

reviews:reviewCount

});


}catch(error){

res.status(500).json({
message:error.message
});

}


});



module.exports=router;
