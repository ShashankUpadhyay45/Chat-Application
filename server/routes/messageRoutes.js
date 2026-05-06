const router = require("express").Router();
const Message = require("../models/Message");


// GET CHAT HISTORY
router.get("/:senderId/:receiverId", async (req, res) => {

  try {

    const { senderId, receiverId } = req.params;

    const messages = await Message.find({
      $or: [

        {
          senderId,
          receiverId,
        },

        {
          senderId: receiverId,
          receiverId: senderId,
        },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages);

  } catch (err) {

    res.status(500).json({
      error: err.message,
    });
  }
});


// DELETE SINGLE MESSAGE
router.delete("/message/:messageId", async (req, res) => {

  try {

    await Message.findByIdAndDelete(
      req.params.messageId
    );

    res.json({
      message: "Message deleted",
    });

  } catch (err) {

    res.status(500).json({
      error: err.message,
    });
  }
});

module.exports = router;