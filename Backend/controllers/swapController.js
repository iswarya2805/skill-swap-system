const SwapRequest = require("../models/SwapRequest");
const Swap = require("../models/Swap");


// Send Request
const sendRequest = async (req, res) => {
  try {
    const { receiver, senderSkill, receiverSkill, message } = req.body;

    if (receiver === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot send request to yourself",
      });
    }

    const alreadySent = await SwapRequest.findOne({
      sender: req.user._id,
      receiver,
      status: "Pending",
    });

    if (alreadySent) {
      return res.status(400).json({
        message: "Request already sent",
      });
    }

    const request = await SwapRequest.create({
      sender: req.user._id,
      receiver,
      senderSkill,
      receiverSkill,
      message,
    });

    res.status(201).json({
      message: "Swap Request Sent Successfully",
      request,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};



// My Sent Requests
const getSentRequests = async (req, res) => {

  try {

    const requests = await SwapRequest.find({
      sender: req.user._id,
    })
      .populate("receiver", "name email profileImage")
      .sort({ createdAt: -1 });

    res.json(requests);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};



// My Received Requests
const getReceivedRequests = async (req, res) => {

  try {

    const requests = await SwapRequest.find({
      receiver: req.user._id,
    })
      .populate("sender", "name email profileImage")
      .sort({ createdAt: -1 });

    res.json(requests);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });

  }

};



// Accept Request
const acceptRequest = async (req, res) => {
  try {
    const request = await SwapRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        message: "Request not found",
      });
    }

    // Only receiver can accept
    if (request.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not allowed to accept this request",
      });
    }

    if (request.status !== "Pending") {
      return res.status(400).json({
        message: "Request already processed",
      });
    }

    request.status = "Accepted";

    const swap = await Swap.create({
      requester: request.sender,
      receiver: request.receiver,
      requesterSkill: request.senderSkill,
      receiverSkill: request.receiverSkill,
      status: "accepted"
    });

    request.swap = swap._id;

    await request.save();

    res.status(200).json({
      message: "Swap Request Accepted Successfully",
      request,
      swap
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};



// Reject Request
const rejectRequest = async (req, res) => {
  try {
    const request = await SwapRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        message: "Request not found",
      });
    }

    // Only receiver can reject
    if (request.receiver.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You are not allowed to reject this request",
      });
    }

    if (request.status !== "Pending") {
      return res.status(400).json({
        message: "Request already processed",
      });
    }

    request.status = "Rejected";

    await request.save();

    res.status(200).json({
      message: "Swap Request Rejected Successfully",
      request,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


module.exports = {
  sendRequest,
  getSentRequests,
  getReceivedRequests,
  acceptRequest,
  rejectRequest,
};