// Step 1: প্রথমেই environment variables load
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");

// Step 2: এখন routes import
const authRoutes = require("./routes/authRoutes");

// Step 3: Database import
const db = require("./config/db");
const requireAuth = require("./middleware/requireAuth");
const authorizeRoles = require("./middleware/authorizeRoles");

// Express app তৈরি
const app = express();

// Middleware
const allowedOrigins = [
  "http://localhost:3000",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);

// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "UMS is running",
  });
});

app.get("/departments", async (req, res) => {
  try {
    // MySQL থেকে departments table-এর সব data আনা
    const [departments] = await db.query("SELECT * FROM departments");

    // API response
    res.status(200).json({
      success: true,
      data: departments,
    });
  } catch (error) {
    console.error("Department Fetch Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch departments",
    });
  }
});
//user info api
app.get("/userinfo", requireAuth, async (req, res) => {
  const userId = req.user.user_id;

  const [userAccount] = await db.execute(
    `SELECT * FROM user_accounts WHERE user_id=?`,
    [userId],
  );
  if (userAccount.length == 0) {
    return res.status(404).json({
      success: false,
      message: "user not found",
    });
  }
  const email = userAccount[0].email;
  const student_id = userAccount[0].student_id;
  const instructor_id = userAccount[0].instructor_id;
  const role = userAccount[0].role;

  if (role == "student") {
    const [studentName] = await db.execute(
      `SELECT student_name
      FROM students WHERE student_id=?`,
      [student_id],
    );
    return res.status(200).json({
      success: true,
      user_name: studentName[0].student_name,
      role: role,
    });
  }
  if (role == "teacher") {
    const [teacherName] = await db.execute(
      `SELECT instructor_name
      FROM instructors WHERE instructor_id=?`,
      [instructor_id],
    );
    return res.status(200).json({
      success: true,
      user_name: teacherName[0].instructor_name,
      role: role,
    });
  }

  res.status(200).json({
    success: true,
    user_name: email,
    role: role,
  });
});

// Create new student academic record
app.post(
  "/api/students",
  requireAuth,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const {
        student_number,
        student_name,
        email,
        department_id,
        admission_year,
      } = req.body;

      // Validate required fields
      if (
        !student_number ||
        !student_name ||
        !email ||
        !department_id ||
        !admission_year
      ) {
        return res.status(400).json({
          success: false,
          message: "All student fields are required.",
        });
      }

      // Insert student into students table
      const [result] = await db.execute(
        `INSERT INTO students
        (student_number, student_name, email, department_id, admission_year)
        VALUES (?, ?, ?, ?, ?)`,
        [
          student_number,
          student_name,
          email.trim().toLowerCase(),
          department_id,
          admission_year,
        ],
      );

      return res.status(201).json({
        success: true,
        message: "Student created successfully.",
        student: {
          student_id: result.insertId,
          student_number,
          student_name,
          email,
          department_id,
          admission_year,
        },
      });
    } catch (error) {
      console.error("Student Creation Error:", error.message);

      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          success: false,
          message: "Student number or email already exists.",
        });
      }

      return res.status(500).json({
        success: false,
        message: "Failed to create student.",
      });
    }
  },
);
// Add new teacher (Admin only)
app.post(
  "/api/instructors",
  requireAuth,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const {
        instructor_name,
        email,
        department_id,
        phone,
        designation,
        hire_date,
      } = req.body;

      // Check required fields
      if (!instructor_name || !email || !department_id || !designation) {
        return res.status(400).json({
          success: false,
          message: "Please fill in all required fields.",
        });
      }

      // Check whether email already exists
      const [existingTeacher] = await db.execute(
        "SELECT instructor_id FROM instructors WHERE email = ?",
        [email],
      );

      if (existingTeacher.length > 0) {
        return res.status(409).json({
          success: false,
          message: "This email is already registered.",
        });
      }

      // Insert teacher into instructors table
      const [result] = await db.execute(
        `INSERT INTO instructors
        (instructor_name, email, department_id, phone, designation, hire_date)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          instructor_name,
          email,
          department_id,
          phone || null,
          designation,
          hire_date || null,
        ],
      );

      // Return newly created instructor ID
      res.status(201).json({
        success: true,
        message: "Teacher added successfully.",
        instructor: {
          instructor_id: result.insertId,
          instructor_name,
          email,
          department_id,
          phone,
          designation,
          hire_date,
        },
      });
    } catch (error) {
      console.error("Add Teacher Error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to add teacher.",
      });
    }
  },
);

//dashboard summary api
app.get(
  "/dashboard-summary",
  requireAuth,
  authorizeRoles("admin"),
  async (req, res) => {
    const [students] = await db.execute(
      `SELECT COUNT(*) AS totalStudents FROM students`,
    );
    const [teacher] = await db.execute(
      `SELECT COUNT(*) AS totalTeachers FROM instructors`,
    );
    const [courses] = await db.execute(
      `SELECT COUNT(*) AS totalCourses FROM courses`,
    );
    const [departments] = await db.execute(
      `SELECT COUNT(*) AS totalDepartments FROM departments`,
    );
    const [active] = await db.execute(
      `SELECT COUNT(*) AS totalActive FROM students WHERE status=? `,
      ["Active"],
    );
    const [enrollments] = await db.execute(
      `SELECT COUNT(*) AS totalEnrollments FROM enrollments `,
    );
    const [currentSemester] = await db.execute(
      `SELECT semester_name  FROM semesters WHERE
      status=? `,
      ["Active"],
    );

    res.status(200).json({
      success: true,
      totalStudents: students[0].totalStudents,
      totalTeachers: teacher[0].totalTeachers,
      totalCourses: courses[0].totalCourses,
      totalDepartments: departments[0].totalDepartments,
      totalActive: active[0].totalActive,
      totalEnrollments: enrollments[0].totalEnrollments,
      currentSemester: currentSemester[0].semester_name,
    });
  },
);
//Display students
// Display students (Admin only)
// 🆕 UPDATED: user_accounts table-এর সাথে LEFT JOIN করে hasAccount বের করা হচ্ছে
app.get(
  "/display-students",
  requireAuth,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const [allStudents] = await db.execute(`
        SELECT
          s.student_id AS id,
          s.student_number AS studentId,
          s.department_id AS department,
          s.student_name AS name,
          s.email,
          s.admission_year,
          s.status,

          CASE
            WHEN u.user_id IS NULL THEN 0
            ELSE 1
          END AS hasAccount

        FROM students AS s

        LEFT JOIN user_accounts AS u
          ON s.student_id = u.student_id

        ORDER BY s.student_id DESC
      `);

      const [departments] = await db.execute(`
        SELECT
          department_id AS id,
          department_name AS name,
          department_code AS code
        FROM departments
      `);

      return res.status(200).json({
        success: true,
        allStudents,
        allDepartments: departments,
      });
    } catch (error) {
      console.error("Display Students Error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch students.",
      });
    }
  },
);
// Display all teachers (Admin only)
// Display all teachers (Admin only)
// 🆕 UPDATED: user_accounts table-এর সাথে LEFT JOIN করে hasAccount বের করা হচ্ছে
app.get(
  "/display-teachers",
  requireAuth,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const [allTeachers] = await db.execute(`
        SELECT
          i.instructor_id AS id,
          i.department_id AS department,
          i.instructor_name AS name,
          i.email,
          i.phone,
          i.designation,
          i.hire_date,
          i.status,

          CASE
            WHEN u.user_id IS NULL THEN 0
            ELSE 1
          END AS hasAccount

        FROM instructors AS i

        LEFT JOIN user_accounts AS u
          ON i.instructor_id = u.instructor_id

        ORDER BY i.instructor_id DESC
      `);

      const [allDepartments] = await db.execute(`
        SELECT
          department_id AS id,
          department_name AS name,
          department_code AS code
        FROM departments
      `);

      return res.status(200).json({
        success: true,
        allTeachers,
        allDepartments,
      });
    } catch (error) {
      console.error("Display Teachers Error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch teachers.",
      });
    }
  },
);
//change email

app.post("/change-email", requireAuth, async (req, res) => {
  try {
    // Frontend থেকে পাওয়া data
    const { newEmail, password } = req.body;

    if (!newEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "Email or password required",
      });
    }

    // Logged-in user এর ID
    const userId = req.user.user_id;
    // console.log("Logged in user:", req.user);
    // console.log("User ID:", userId);
    // console.log("Request body:", req.body);

    // Current user এর password hash বের করা
    const [users] = await db.execute(
      `SELECT password_hash
       FROM user_accounts
       WHERE user_id = ?`,
      [userId],
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Password compare
    const comparePassword = await bcrypt.compare(
      password,
      users[0].password_hash,
    );

    if (!comparePassword) {
      return res.status(401).json({
        success: false,
        message: "Wrong password",
      });
    }

    // নতুন email আগে থেকে আছে কি না check
    const [existingEmail] = await db.execute(
      `SELECT user_id FROM user_accounts WHERE email = ?`,
      [newEmail],
    );

    if (existingEmail.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    // Email update
    await db.execute(`UPDATE user_accounts SET email = ? WHERE user_id = ?`, [
      newEmail,
      userId,
    ]);

    return res.status(200).json({
      success: true,
      message: "Email updated successfully",
      newEmail: newEmail,
    });
  } catch (error) {
    console.error("Change Email Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

//change password
app.post("/change-password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  const userId = req.user.user_id;

  if (!currentPassword || !newPassword || !confirmPassword) {
    return res.status(404).json({
      success: false,
      message: "Fill all the fields",
    });
  }

  if (newPassword.length < 8) {
    return res.status(405).json({
      success: false,
      message: "password is too short",
    });
  }

  if (newPassword !== confirmPassword) {
    return res.status(405).json({
      success: false,
      message: "Confirm password does not match with your new password",
    });
  }

  const [oldPassword] = await db.execute(
    `SELECT password_hash as password FROM user_accounts WHERE user_id=?`,
    [userId],
  );

  const comparePass = await bcrypt.compare(
    currentPassword,
    oldPassword[0].password,
  );
  if (!comparePass) {
    return res.status(404).json({
      success: false,
      message: "current password does not match",
    });
  }
  const newPassHash = await bcrypt.hash(newPassword, 12);

  await db.execute(`UPDATE user_accounts SET password_hash=? WHERE user_id=?`, [
    newPassHash,
    userId,
  ]);
  res.status(200).json({
    succes: true,
    message: "Password changed successfully",
  });
});
//add admin api
// Add new admin
// 🆕 UPDATED: Only existing admin can create another admin
app.post(
  "/add-admin",
  requireAuth,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const { email, password, confirmPassword } = req.body;

      if (!email || !password || !confirmPassword) {
        return res.status(400).json({
          success: false,
          message: "Please fill in all fields.",
        });
      }

      // 🆕 UPDATED: Normalize email
      const normalizedEmail = email.trim().toLowerCase();

      // 🆕 UPDATED: Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(normalizedEmail)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email address.",
        });
      }

      if (password.trim().length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters.",
        });
      }

      if (password !== confirmPassword) {
        return res.status(400).json({
          success: false,
          message: "Passwords do not match.",
        });
      }

      const [checkEmail] = await db.execute(
        `SELECT user_id FROM user_accounts WHERE email = ?`,
        [normalizedEmail],
      );

      if (checkEmail.length > 0) {
        return res.status(409).json({
          success: false,
          message: "Email already exists.",
        });
      }

      const passHash = await bcrypt.hash(password, 12);

      await db.execute(
        `INSERT INTO user_accounts
          (email, password_hash, role)
         VALUES (?, ?, ?)`,
        [normalizedEmail, passHash, "admin"],
      );

      return res.status(201).json({
        success: true,
        message: "Admin added successfully.",
      });
    } catch (error) {
      console.error("Add Admin Error:", error);

      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({
          success: false,
          message: "Email already exists.",
        });
      }

      return res.status(500).json({
        success: false,
        message: "Failed to add admin.",
      });
    }
  },
);
//remove admin

app.post(
  "/remove-admin",
  requireAuth,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const { email, password } = req.body;
      const userId = req.user.user_id;

      // Check required fields
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: "Please fill in all fields",
        });
      }

      // Find the admin to remove
      const [checkEmail] = await db.execute(
        `SELECT user_id, email, role
         FROM user_accounts
         WHERE email = ?`,
        [email],
      );

      if (checkEmail.length === 0 || checkEmail[0].role !== "admin") {
        return res.status(404).json({
          success: false,
          message: "Admin does not exist",
        });
      }

      // Prevent deleting your own account
      if (Number(checkEmail[0].user_id) === Number(userId)) {
        return res.status(400).json({
          success: false,
          message: "You cannot remove your own account",
        });
      }

      // Verify current admin's password
      const [userPass] = await db.execute(
        `SELECT password_hash
         FROM user_accounts
         WHERE user_id = ?`,
        [userId],
      );

      if (userPass.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Your account was not found",
        });
      }

      const checkPass = await bcrypt.compare(
        password,
        userPass[0].password_hash,
      );

      if (!checkPass) {
        return res.status(401).json({
          success: false,
          message: "Your password is incorrect",
        });
      }

      // Remove the selected admin
      await db.execute(`DELETE FROM user_accounts WHERE user_id = ?`, [
        checkEmail[0].user_id,
      ]);

      return res.status(200).json({
        success: true,
        message: "Admin removed successfully",
      });
    } catch (error) {
      console.error("Remove Admin Error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to remove admin",
      });
    }
  },
);
//display departments

app.get(
  "/display-departments",
  requireAuth,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const [allDepartments] = await db.execute(`
        SELECT
          department_id AS id,
          department_name AS name,
          department_code AS code,
          office_location,
          created_at
        FROM departments
        ORDER BY department_id DESC
      `);

      res.status(200).json({
        success: true,
        allDepartments,
      });
    } catch (error) {
      console.error("Display Departments Error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to fetch departments.",
      });
    }
  },
);
//add departments

app.post(
  "/api/departments",
  requireAuth,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const { department_name, department_code, office_location } = req.body;

      // Validate required fields
      if (!department_name || !department_code) {
        return res.status(400).json({
          success: false,
          message: "Department name and code are required.",
        });
      }

      // Check duplicate department name or code
      const [existingDepartment] = await db.execute(
        `SELECT department_id
         FROM departments
         WHERE department_name = ? OR department_code = ?`,
        [department_name.trim(), department_code.trim()],
      );

      if (existingDepartment.length > 0) {
        return res.status(409).json({
          success: false,
          message: "Department name or code already exists.",
        });
      }

      // Insert new department
      const [result] = await db.execute(
        `INSERT INTO departments
         (department_name, department_code, office_location)
         VALUES (?, ?, ?)`,
        [
          department_name.trim(),
          department_code.trim().toUpperCase(),
          office_location?.trim() || null,
        ],
      );

      res.status(201).json({
        success: true,
        message: "Department added successfully.",
        department: {
          id: result.insertId,
          name: department_name.trim(),
          code: department_code.trim().toUpperCase(),
          office_location: office_location?.trim() || null,
        },
      });
    } catch (error) {
      console.error("Add Department Error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to add department.",
      });
    }
  },
);
//course api

app.get(
  "/display-courses",
  requireAuth,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      // Join courses with departments
      const [allCourses] = await db.execute(`
        SELECT
          c.course_id AS id,
          c.course_code AS code,
          c.course_name AS name,
          c.credit,
          c.description,
          d.department_id,
          d.department_name AS department,
          d.department_code AS department_code
        FROM courses c
        LEFT JOIN departments d
          ON c.department_id = d.department_id
        ORDER BY c.course_id DESC
      `);

      // Get actual total course count
      const [courseCount] = await db.execute(`
        SELECT COUNT(*) AS totalCourses
        FROM courses
      `);

      res.status(200).json({
        success: true,
        allCourses,
        totalCourses: courseCount[0].totalCourses,
      });
    } catch (error) {
      console.error("Display Courses Error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to fetch courses.",
      });
    }
  },
);
//student dashboard

app.get("/student-dashboard", requireAuth, async (req, res) => {
  try {
    const userId = req.user.user_id;

    // Check student role and get student ID
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Students only.",
      });
    }

    const [myStudentId] = await db.execute(
      `SELECT student_id AS id
       FROM user_accounts
       WHERE user_id = ?`,
      [userId],
    );

    if (myStudentId.length === 0 || !myStudentId[0].id) {
      return res.status(404).json({
        success: false,
        message: "You are no longer a student.",
      });
    }

    const studentId = myStudentId[0].id;

    // Count enrolled courses
    const [courseCount] = await db.execute(
      `SELECT COUNT(*) AS courseCount
       FROM enrollments
       WHERE student_id = ?`,
      [studentId],
    );

    // [UPDATED] LEFT JOIN results
    // Result না থাকলেও enrolled course পাওয়া যাবে।
    const [allCourse] = await db.execute(
      `SELECT
          c.course_id,
          c.course_code,
          c.course_name,
          c.credit,
          c.description,
          i.instructor_name,
          s.schedule,
          s.room,
          r.grade,
          r.marks
       FROM courses AS c
       JOIN sections AS s
         ON c.course_id = s.course_id
       JOIN enrollments AS e
         ON s.section_id = e.section_id
       JOIN instructors AS i
         ON i.instructor_id = s.instructor_id
       LEFT JOIN results AS r
         ON e.enrollment_id = r.enrollment_id
       WHERE e.student_id = ?`,
      [studentId],
    );

    // Get department code
    const [depCode] = await db.execute(
      `SELECT d.department_code AS code
       FROM students AS s
       JOIN departments AS d
         ON s.department_id = d.department_id
       WHERE s.student_id = ?`,
      [studentId],
    );

    // Get student name
    const [studentInfo] = await db.execute(
      `SELECT s.student_name
       FROM students AS s
       JOIN user_accounts AS u
         ON s.student_id = u.student_id
       WHERE u.user_id = ?`,
      [userId],
    );

    // [UPDATED] Total attendance count
    const [totalaAttendance] = await db.execute(
      `SELECT COUNT(*) AS totalAttendance
       FROM attendance AS a
       JOIN enrollments AS e
         ON a.enrollment_id = e.enrollment_id
       WHERE e.student_id = ?`,
      [studentId],
    );

    // [UPDATED] Count Present classes separately
    const [presentCount] = await db.execute(
      `SELECT COUNT(*) AS present
       FROM attendance AS a
       JOIN enrollments AS e
         ON a.enrollment_id = e.enrollment_id
       WHERE e.student_id = ? AND a.status = ?`,
      [studentId, "Present"],
    );

    // Count Absent classes
    const [absent] = await db.execute(
      `SELECT COUNT(*) AS absent
       FROM attendance AS a
       JOIN enrollments AS e
         ON a.enrollment_id = e.enrollment_id
       WHERE e.student_id = ? AND a.status = ?`,
      [studentId, "Absent"],
    );

    // [NEW] Count Late classes
    const [late] = await db.execute(
      `SELECT COUNT(*) AS late
       FROM attendance AS a
       JOIN enrollments AS e
         ON a.enrollment_id = e.enrollment_id
       WHERE e.student_id = ? AND a.status = ?`,
      [studentId, "Late"],
    );

    // [NEW] Course-wise attendance
    const [courseAttendance] = await db.execute(
      `SELECT
          c.course_id,
          c.course_code,
          c.course_name,
          COUNT(*) AS total,
          SUM(
            CASE WHEN a.status = 'Present'
            THEN 1 ELSE 0 END
          ) AS present,
          SUM(
            CASE WHEN a.status = 'Absent'
            THEN 1 ELSE 0 END
          ) AS absent,
          SUM(
            CASE WHEN a.status = 'Late'
            THEN 1 ELSE 0 END
          ) AS late
       FROM attendance AS a
       JOIN enrollments AS e
         ON a.enrollment_id = e.enrollment_id
       JOIN sections AS s
         ON e.section_id = s.section_id
       JOIN courses AS c
         ON s.course_id = c.course_id
       WHERE e.student_id = ?
       GROUP BY
         c.course_id,
         c.course_code,
         c.course_name
       ORDER BY c.course_code`,
      [studentId],
    );

    // Get active semester
    // [UPDATED] LIMIT 1 added
    const [semester] = await db.execute(
      `SELECT semester_name
       FROM semesters
       WHERE status = ?
       LIMIT 1`,
      ["Active"],
    );

    // [NEW] Convert MySQL values to numbers
    const total = Number(totalaAttendance[0].totalAttendance);
    const present = Number(presentCount[0].present);
    const absentCount = Number(absent[0].absent);
    const lateCount = Number(late[0].late);

    // [UPDATED] Late is also counted as attended
    // Prevent division by zero
    const attendance = total > 0 ? ((present + lateCount) / total) * 100 : 0;

    // Send response
    res.status(200).json({
      success: true,

      // Existing dashboard data
      courseCount: courseCount[0].courseCount,
      allCourse,
      departmentCode: depCode[0]?.code || null,
      studentName: studentInfo[0]?.student_name || null,
      semester: semester[0]?.semester_name || "Not available",

      // [UPDATED] Overall attendance data
      totalAttendance: total,
      present,
      absent: absentCount,
      late: lateCount,
      attendance,

      // [NEW] Course-wise attendance data
      courseAttendance,
    });
  } catch (error) {
    console.error("Student Dashboard Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
});
//student porfile

app.get("/student-profile", requireAuth, async (req, res) => {
  try {
    // Only students can access this API
    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Students only.",
      });
    }

    const userId = req.user.user_id;

    // Get student profile and related academic information
    const [studentInfo] = await db.execute(
      `SELECT
          s.student_id AS studentId,
          s.student_number AS studentNumber,
          s.student_name AS name,
          u.email AS email,
          d.department_name AS department,
          s.admission_year AS admissionYear,
          s.status AS status,

          (
            SELECT semester_name
            FROM semesters
            WHERE status = 'Active'
            LIMIT 1
          ) AS semester

       FROM user_accounts AS u

       JOIN students AS s
         ON u.student_id = s.student_id

       LEFT JOIN departments AS d
         ON s.department_id = d.department_id

       WHERE u.user_id = ?`,
      [userId],
    );

    if (studentInfo.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found.",
      });
    }

    const student = studentInfo[0];

    res.status(200).json({
      success: true,
      profile: {
        ...student,

        // These fields need to be confirmed from your DB schema
        phone: null,
        address: null,
        program: null,
      },
    });
  } catch (error) {
    console.error("Student Profile Error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
});

// Database connection test এবং server চালু
async function startServer() {
  try {
    // MySQL connection test
    await db.query("SELECT 1");

    console.log("MySQL Database Connected Successfully!");

    // Server port
    const PORT = process.env.PORT || 8000;

    // Server চালু (একবারই)
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database Connection Failed:", error.message);
  }
}

startServer();
