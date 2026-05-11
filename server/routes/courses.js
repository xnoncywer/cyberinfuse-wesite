const express = require("express");

const router = express.Router();

const db = require("../db");

const authMiddleware = require("../middleware/authMiddleware");


// GET ALL COURSES
router.get("/", async (req, res) => {

  const [courses] = await db.query(
    "SELECT * FROM courses"
  );

  res.json(courses);

});


// GET SINGLE COURSE
router.get("/:id", async (req, res) => {

  const [courses] = await db.query(
    "SELECT * FROM courses WHERE id = ?",
    [req.params.id]
  );

  res.json(courses[0]);

});


// ENROLL
router.post(
  "/enroll",
  authMiddleware,

  async (req, res) => {

    const { course_id } = req.body;

    await db.query(
      `
      INSERT INTO enrollments
      (user_id, course_id)
      VALUES (?, ?)
      `,
      [req.user.id, course_id]
    );

    res.json({
      success: true,
      message: "Course enrolled"
    });

  }
);


// MY COURSES
router.get(
  "/my",
  authMiddleware,

  async (req, res) => {

    const [courses] = await db.query(
      `
      SELECT courses.*
      FROM enrollments
      JOIN courses
      ON courses.id = enrollments.course_id
      WHERE enrollments.user_id = ?
      `,
      [req.user.id]
    );

    res.json(courses);

  }
);

module.exports = router;