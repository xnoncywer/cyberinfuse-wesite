const express = require("express");

const router = express.Router();

const db = require("../db");

router.post("/", async (req, res) => {

  try {

    const {
      name,
      email,
      service,
      message
    } = req.body;

    await db.query(
      `
      INSERT INTO contact_submissions
      (name, email, service, message)
      VALUES (?, ?, ?, ?)
      `,
      [
        name,
        email,
        service,
        message
      ]
    );

    res.json({
      success: true,
      message: "Message submitted"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false
    });

  }

});

module.exports = router;