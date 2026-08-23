const Message = require("../models/Message");
const Swap = require("../models/Swap");

exports.sendMessage = async (req, res) => {
  try {
    const { swapId, receiver, message } = req.body;

    if (!receiver || !message) {
      return res.status(400).json({
        message: "Receiver and message are required"
      });
    }

    const swap = await Swap.findById(swapId);

    if (!swap) {
      return res.status(404).json({
        message: "Swap not found"
      });
    }

    if (swap.status !== "active") {
      return res.status(400).json({
        message: "Chat is available only for active swaps"
      });
    }

    if (
      swap.requester.toString() !== req.user._id.toString() &&
      swap.receiver.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "Not authorized"
      });
    }

    const newMessage = await Message.create({
      swap: swapId,
      sender: req.user._id,
      receiver,
      message
    });

    const populatedMessage = await Message.findById(
      newMessage._id
    )
      .populate("sender", "name profileImage")
      .populate("receiver", "name profileImage");

    res.status(201).json(populatedMessage);

  } catch (error) {
    console.error("Send message error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};


exports.getMessages = async (req, res) => {
  try {
    const messages = await Message.find({
      swap: req.params.swapId
    })
      .populate("sender", "name profileImage")
      .populate("receiver", "name profileImage")
      .sort({ createdAt: 1 });

    res.json(messages);

  } catch (error) {
    console.error("Get messages error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};