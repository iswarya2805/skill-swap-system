const SwapRequest = require("../models/SwapRequest");

const getDashboard = async (req, res) => {
  console.log("🔥 DASHBOARD CONTROLLER CALLED");

  try {
    const userId = req.user._id;

    const sentRequests = await SwapRequest.countDocuments({
      sender: userId
    });

    const receivedRequests = await SwapRequest.countDocuments({
      receiver: userId
    });

    const acceptedRequests = await SwapRequest.countDocuments({
      receiver: userId,
      status: "Accepted"
    });

    const rejectedRequests = await SwapRequest.countDocuments({
      receiver: userId,
      status: "Rejected"
    });

    const pendingRequests = await SwapRequest.countDocuments({
      receiver: userId,
      status: "Pending"
    });

    console.log("DASHBOARD DATA:", {
      sentRequests,
      receivedRequests,
      acceptedRequests,
      rejectedRequests,
      pendingRequests
    });

    return res.json({
      profile: req.user,
      statistics: {
        sentRequests,
        receivedRequests,
        acceptedRequests,
        rejectedRequests,
        pendingRequests
      }
    });

  } catch (error) {
    console.error("DASHBOARD REAL ERROR:", error.message);

    // Don't send another response if Express already sent one
    if (res.headersSent) {
      return;
    }

    return res.status(500).json({
      message: error.message
    });
  }
};

module.exports = {
  getDashboard
};