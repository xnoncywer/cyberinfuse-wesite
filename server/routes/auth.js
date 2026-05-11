const express = require("express");

const router = express.Router();

const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");

const { body, validationResult } = require("express-validator");

const db = require("../db");


// REGISTER
router.post(
  "/register",

  [
    body("first_name")
      .notEmpty()
      .withMessage("First name required"),

    body("last_name")
      .notEmpty()
      .withMessage("Last name required"),

    body("email")
      .isEmail()
      .withMessage("Valid email required"),

    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters")
  ],

  async (req, res) => {

    try {

      const errors = validationResult(req);

      if (!errors.isEmpty()) {

        return res.status(400).json({
          success: false,
          message: errors.array()[0].msg
        });

      }

      const {
        first_name,
        last_name,
        email,
        password
      } = req.body;


      // CHECK EXISTING USER
      const [existing] = await db.query(
        "SELECT * FROM users WHERE email = ?",
        [email]
      );

      if (existing.length > 0) {

        return res.status(400).json({
          success: false,
          message: "Email already exists"
        });

      }


      // HASH PASSWORD
      const hashedPassword = await bcrypt.hash(password, 12);


      // INSERT USER
      await db.query(
        `
        INSERT INTO users
        (first_name, last_name, email, password_hash)
        VALUES (?, ?, ?, ?)
        `,
        [
          first_name,
          last_name,
          email,
          hashedPassword
        ]
      );


      // CREATE TOKEN
      const token = jwt.sign(
        { email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );


      // COOKIE
      res.cookie("token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 7 * 24 * 60 * 60 * 1000
      });


      res.status(201).json({
        success: true,
        message: "Account created successfully"
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({
        success: false,
        message: "Server Error"
      });

    }

  }
);


// LOGIN
router.post(
  "/login",

  [
    body("email")
      .isEmail()
      .withMessage("Valid email required"),

    body("password")
      .notEmpty()
      .withMessage("Password required")
  ],

  async (req, res) => {

    try {

      const errors = validationResult(req);

      if (!errors.isEmpty()) {

        return res.status(400).json({
          success: false,
          message: errors.array()[0].msg
        });

      }

      const { email, password } = req.body;


      // FIND USER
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


      // CHECK PASSWORD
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


      // TOKEN
      const token = jwt.sign(
        {
          id: user.id,
          email: user.email
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );


      // COOKIE
      res.cookie("token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 7 * 24 * 60 * 60 * 1000
      });


      res.json({
        success: true,
        message: "Login successful"
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({
        success: false,
        message: "Server Error"
      });

    }

  }
);


// LOGOUT
router.post("/logout", (req, res) => {

  res.clearCookie("token", {
    httpOnly: true,
    secure: true,
    sameSite: "none"
  });

  res.json({
    success: true,
    message: "Logged out"
  });

});


module.exports = router;