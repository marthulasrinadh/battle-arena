require("dotenv").config();

const express = require("express");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");

const app = express();


// ==================================================
// SERVER PORT
// ==================================================

const PORT = process.env.PORT || 4000;


// ==================================================
// MIDDLEWARE
// ==================================================

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// ==================================================
// SERVE FRONTEND
// ==================================================

app.use(express.static(path.join(__dirname, "..")));


// ==================================================
// TIDB CLOUD DATABASE CONFIGURATION
// ==================================================

const caPath = path.join(
    __dirname,
    "certs",
    "ca.pem"
);


// Check CA certificate

if (!fs.existsSync(caPath)) {

    console.error("");
    console.error("======================================");
    console.error("❌ CA CERTIFICATE NOT FOUND");
    console.error("======================================");
    console.error("Expected file:");
    console.error(caPath);
    console.error("======================================");
    process.exit(1);
}


// Database configuration

const dbConfig = {

    host: process.env.DB_HOST,

    user: process.env.DB_USER,

    password: process.env.DB_PASSWORD,

    database: process.env.DB_NAME || "battle_arena",

    port: Number(process.env.DB_PORT) || 4000,

    ssl: {

        ca: fs.readFileSync(caPath)

    }

};


// ==================================================
// DATABASE CONNECTION
// ==================================================

let db = null;


async function connectDatabase() {

    try {

        console.log("");
        console.log("======================================");
        console.log("       ⚔ BATTLE ARENA ⚔");
        console.log("======================================");
        console.log("Connecting to TiDB Cloud...");
        console.log("--------------------------------------");


        db = await mysql.createConnection(dbConfig);


        // Test connection

        await db.query("SELECT 1");


        console.log("✅ MySQL / TiDB connected successfully");

        console.log("--------------------------------------");

        console.log("Database:", process.env.DB_NAME);

        console.log("Host:", process.env.DB_HOST);

        console.log("Port:", process.env.DB_PORT);

        console.log("======================================");


    } catch (error) {

        console.error("");
        console.error("======================================");
        console.error("❌ TIDB CONNECTION FAILED");
        console.error("======================================");
        console.error(error.message);
        console.error("======================================");

        db = null;

    }

}


// ==================================================
// DATABASE CHECK MIDDLEWARE
// ==================================================

function checkDatabase(req, res, next) {

    if (!db) {

        return res.status(503).json({

            success: false,

            message: "Database is not connected."

        });

    }

    next();

}


// ==================================================
// TEST SERVER
// ==================================================

app.get("/api/test", async (req, res) => {

    try {

        if (!db) {

            return res.status(503).json({

                success: false,

                message: "Database is not connected."

            });

        }


        await db.query("SELECT 1");


        res.json({

            success: true,

            message: "Battle Arena server is working!",

            database: "Connected"

        });


    } catch (error) {

        console.error(
            "API TEST ERROR:",
            error.message
        );


        res.status(500).json({

            success: false,

            message: "Database test failed."

        });

    }

});


// ==================================================
// REGISTER
// ==================================================

app.post(
    "/register",
    checkDatabase,
    async (req, res) => {

        try {

            const {
                username,
                email,
                password
            } = req.body;


            console.log("");
            console.log("======================================");
            console.log("REGISTER REQUEST");
            console.log("Email:", email);
            console.log("======================================");


            // Validate fields

            if (
                !username ||
                !email ||
                !password
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Please fill all fields."

                });

            }


            // Validate password

            if (password.length < 6) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Password must be at least 6 characters."

                });

            }


            // Check existing user

            const [existingUsers] =
                await db.query(

                    `SELECT id
                     FROM users
                     WHERE email = ?
                     LIMIT 1`,

                    [email]

                );


            if (existingUsers.length > 0) {

                return res.status(409).json({

                    success: false,

                    message:
                        "Email already registered."

                });

            }


            // Hash password

            const hashedPassword =
                await bcrypt.hash(
                    password,
                    10
                );


            // Insert user

            const [result] =
                await db.query(

                    `INSERT INTO users
                    (username, email, password)
                    VALUES (?, ?, ?)`,

                    [
                        username,
                        email,
                        hashedPassword
                    ]

                );


            console.log(
                "✅ Registration successful"
            );


            res.status(201).json({

                success: true,

                message:
                    "Registration successful!",

                userId:
                    result.insertId,

                username: username

            });


        } catch (error) {

            console.error("");
            console.error(
                "❌ REGISTER ERROR:",
                error.message
            );


            res.status(500).json({

                success: false,

                message:
                    "Registration failed."

            });

        }

    }
);


// ==================================================
// LOGIN
// ==================================================

app.post(
    "/login",
    checkDatabase,
    async (req, res) => {

        try {

            const {
                email,
                password
            } = req.body;


            console.log("");
            console.log("======================================");
            console.log("LOGIN REQUEST");
            console.log("Email:", email);
            console.log("======================================");


            // Validate fields

            if (
                !email ||
                !password
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Please enter email and password."

                });

            }


            // Find user

            const [users] =
                await db.query(

                    `SELECT
                        id,
                        username,
                        email,
                        password
                     FROM users
                     WHERE email = ?
                     LIMIT 1`,

                    [email]

                );


            // User not found

            if (users.length === 0) {

                console.log(
                    "❌ User not found"
                );


                return res.status(401).json({

                    success: false,

                    message:
                        "Invalid email or password."

                });

            }


            const user = users[0];


            // Compare password

            const passwordMatch =
                await bcrypt.compare(

                    password,

                    user.password

                );


            if (!passwordMatch) {

                console.log(
                    "❌ Incorrect password"
                );


                return res.status(401).json({

                    success: false,

                    message:
                        "Invalid email or password."

                });

            }


            // Login successful

            console.log(
                "✅ LOGIN SUCCESS:",
                user.username
            );


            res.status(200).json({

                success: true,

                message:
                    "Login successful!",

                userId: user.id,

                username: user.username,

                email: user.email

            });


        } catch (error) {

            console.error("");
            console.error(
                "❌ LOGIN ERROR:",
                error.message
            );


            res.status(500).json({

                success: false,

                message:
                    "Login failed."

            });

        }

    }
);


// ==================================================
// GET USER
// ==================================================

app.get(
    "/api/user/:id",
    checkDatabase,
    async (req, res) => {

        try {

            const userId =
                req.params.id;


            const [users] =
                await db.query(

                    `SELECT
                        id,
                        username,
                        email
                     FROM users
                     WHERE id = ?
                     LIMIT 1`,

                    [userId]

                );


            if (users.length === 0) {

                return res.status(404).json({

                    success: false,

                    message:
                        "User not found."

                });

            }


            res.json({

                success: true,

                user: users[0]

            });


        } catch (error) {

            console.error(
                "USER ERROR:",
                error.message
            );


            res.status(500).json({

                success: false,

                message:
                    "Unable to get user."

            });

        }

    }
);


// ==================================================
// HOME PAGE
// ==================================================

app.get("/", (req, res) => {

    res.sendFile(

        path.join(
            __dirname,
            "..",
            "index.html"
        )

    );

});


// ==================================================
// 404 API HANDLER
// ==================================================

app.use("/api", (req, res) => {

    res.status(404).json({

        success: false,

        message: "API endpoint not found."

    });

});


// ==================================================
// START SERVER
// ==================================================

async function startServer() {

    await connectDatabase();


    app.listen(

        PORT,

        "0.0.0.0",

        () => {

            console.log("");
            console.log("======================================");
            console.log("       ⚔ BATTLE ARENA ⚔");
            console.log("======================================");

            console.log(
                `Server running on port: ${PORT}`
            );

            console.log(
                "Local: http://localhost:" +
                PORT
            );

            console.log("======================================");
            console.log("");

        }

    );

}


startServer();