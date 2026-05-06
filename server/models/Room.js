const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({
  participants: [String],
  lastMessage: String
});

module.exports = mongoose.model("Room", roomSchema);