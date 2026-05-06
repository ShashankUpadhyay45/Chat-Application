const Message = require("../models/Message");

const onlineUsers = {};

module.exports = (io) => {

  io.on("connection", (socket) => {

    console.log("User connected:", socket.id);

    // JOIN USER
    socket.on("join", (userId) => {

      onlineUsers[userId] = socket.id;

      socket.join(userId);

      console.log(`${userId} joined`);

      // UPDATE ONLINE STATUS
      io.emit("userOnline", userId);
    });

    // SEND MESSAGE
    socket.on("sendMessage", async (data) => {

      try {

        const {
          senderId,
          receiverId,
          message,
        } = data;

        // VALIDATION
        if (
          !senderId ||
          !receiverId ||
          !message
        ) {
          return;
        }

        // SAVE MESSAGE
        const savedMessage =
          await Message.create({
            senderId,
            receiverId,
            message,
          });

        // FETCH COMPLETE MESSAGE
        const fullMessage =
          await Message.findById(
            savedMessage._id
          );

        // SEND TO RECEIVER
        io.to(receiverId).emit(
          "receiveMessage",
          fullMessage
        );

        // SEND TO SENDER
        io.to(senderId).emit(
          "receiveMessage",
          fullMessage
        );

      } catch (err) {

        console.log(
          "Socket Message Error:",
          err
        );
      }
    });

    // TYPING
    socket.on("typing", ({ senderId, receiverId }) => {

      io.to(receiverId).emit(
        "userTyping",
        senderId
      );
    });

    // STOP TYPING
    socket.on(
      "stopTyping",
      ({ senderId, receiverId }) => {

        io.to(receiverId).emit(
          "userStoppedTyping",
          senderId
        );
      }
    );

    // DISCONNECT
    socket.on("disconnect", () => {

      console.log("User disconnected");

      for (let userId in onlineUsers) {

        if (
          onlineUsers[userId] === socket.id
        ) {

          delete onlineUsers[userId];

          io.emit(
            "userOffline",
            userId
          );

          break;
        }
      }
    });
  });
};