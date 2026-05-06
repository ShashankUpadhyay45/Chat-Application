const router = require("express").Router();
const User = require("../models/user");

router.get("/", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
});

module.exports = router;