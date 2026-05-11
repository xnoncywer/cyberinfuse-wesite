const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { body, validationResult } = require("express-validator");

const router = express.Router();

const db = require("../db");

const authMiddleware = require("../middleware/authMiddleware");


// REGISTER
router.post(
  "/register",

  [
    body("first_name").notEmpty(),
    body("last_name").notEmpty(),
    body("email").isEmail(),
    body("password").isLength({ min: 6 })
  ],

  async (req, res) => {

    try {

      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({
          errors: errors.array()
        });
      }

      const {
        first_name,
        last_name,
        email,
        password
      } = req.body;

      const [existing] = await db.query(
        "SELECT id FROM users WHERE email = ?",
        [email]
      );

      if (existing.length > 0) {
        return res.status(400).json({
          success: false,
          message: "Email already exists"
        });
      }

      const password_hash = await bcrypt.hash(password, 12);

      const [result] = await db.query(
        `
        INSERT INTO users
        (first_name, last_name, email, password_hash)
        VALUES (?, ?, ?, ?)
        `,
        [
          first_name,
          last_name,
          email,
          password_hash
        ]
      );

      const token = jwt.sign(
        {
          id: result.insertId,
          email
        },
        process.env.JWT_SECRET,
        {
          expiresIn: "7d"
        }
      );

      res.cookie("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "lax"
      });

      res.json({
        success: true,
        message: "User registered"
      });

    } catch (err) {

      console.log(err);

      res.status(500).json({
        success: false,
        message: "Server Error"
      });

    }

  }
);


// LOGIN
router.post("/login", async (req, res) => {

  try {

    const { email, password } = req.body;

    const [users] = await db.query(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const user = users[0];

    const isMatch = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax"
    });

    res.json({
      success: true,
      message: "Login successful"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      message: "Server Error"
    });

  }

});


// LOGOUT
router.post("/logout", (req, res) => {

  res.clearCookie("token");

  res.json({
    success: true
  });

});


// GET CURRENT USER
router.get(
  "/me",
  authMiddleware,

  async (req, res) => {

    const [users] = await db.query(
      `
      SELECT
      id,
      first_name,
      last_name,
      email,
      created_at
      FROM users
      WHERE id = ?
      `,
      [req.user.id]
    );

    res.json(users[0]);

  }
);

module.exports = router;