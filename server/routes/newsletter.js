const express = require("express");

const router = express.Router();

const db = require("../db");

router.post("/", async (req, res) => {

  try {

    const { email } = req.body;

    await db.query(
      `
      INSERT INTO newsletter_emails
      (email)
      VALUES (?)
      `,
      [email]
    );

    res.json({
      success: true,
      message: "Subscribed"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false
    });

  }

});

module.exports = router;