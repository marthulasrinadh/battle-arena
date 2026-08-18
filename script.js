```javascript
console.log("BATTLE ARENA SCRIPT LOADED");

// ======================================================
// PUBLIC BACKEND URL
// ======================================================
// IMPORTANT:
// This must be your PUBLIC Node.js server URL.
//
// DO NOT use your Netlify URL here.
// DO NOT use localhost.
//
// Example:
// const API_URL = "https://battle-arena-api.example.com";
//
// Replace the value below after you get your backend URL.
// ======================================================

const API_URL = "https://amazing-genie-1a5be5.netlify.app/ ";


// ======================================================
// REGISTER
// ======================================================

async function registerUser() {

    const username =
        document.getElementById("username").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const password =
        document.getElementById("password").value;

    const message =
        document.getElementById("message");


    message.innerText = "Creating account...";


    if (!username || !email || !password) {

        message.innerText =
            "Please fill all fields.";

        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/register`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    username: username,
                    email: email,
                    password: password
                })
            }
        );


        const data =
            await response.json();


        if (response.ok) {

            message.innerText =
                "Registration successful!";


            document.getElementById(
                "username"
            ).value = "";


            document.getElementById(
                "email"
            ).value = "";


            document.getElementById(
                "password"
            ).value = "";


            document.getElementById(
                "loginEmail"
            ).value = email;

        } else {

            message.innerText =
                data.message ||
                "Registration failed.";

        }

    } catch (error) {

        console.error(
            "REGISTER ERROR:",
            error
        );


        message.innerText =
            "Server connection failed.";

    }
}


// ======================================================
// LOGIN
// ======================================================

async function loginUser() {

    const email =
        document.getElementById(
            "loginEmail"
        ).value.trim();


    const password =
        document.getElementById(
            "loginPassword"
        ).value;


    const message =
        document.getElementById(
            "loginMessage"
        );


    message.innerText =
        "Logging in...";


    if (!email || !password) {

        message.innerText =
            "Please enter email and password.";

        return;
    }


    try {

        const response = await fetch(
            `${API_URL}/login`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        );


        const data =
            await response.json();


        console.log(
            "Login response:",
            data
        );


        if (response.ok && data.success) {

            localStorage.setItem(
                "battleArenaUser",
                JSON.stringify({
                    userId: data.userId,
                    username: data.username,
                    email: data.email
                })
            );


            showDashboard(
                data.username
            );

        } else {

            message.innerText =
                data.message ||
                "Invalid email or password.";

        }

    } catch (error) {

        console.error(
            "LOGIN ERROR:",
            error
        );


        message.innerText =
            "Server connection failed.";

    }
}


// ======================================================
// SHOW DASHBOARD
// ======================================================

function showDashboard(username) {

    const authPage =
        document.getElementById(
            "authPage"
        );


    const dashboard =
        document.getElementById(
            "dashboard"
        );


    const welcomePlayer =
        document.getElementById(
            "welcomePlayer"
        );


    if (authPage) {

        authPage.style.display =
            "none";

    }


    if (dashboard) {

        dashboard.style.display =
            "block";

    }


    if (welcomePlayer) {

        welcomePlayer.innerText =
            "Welcome, " + username + "!";

    }

}


// ======================================================
// LOGOUT
// ======================================================

function logout() {

    localStorage.removeItem(
        "battleArenaUser"
    );


    const dashboard =
        document.getElementById(
            "dashboard"
        );


    const authPage =
        document.getElementById(
            "authPage"
        );


    const loginEmail =
        document.getElementById(
            "loginEmail"
        );


    const loginPassword =
        document.getElementById(
            "loginPassword"
        );


    const loginMessage =
        document.getElementById(
            "loginMessage"
        );


    if (dashboard) {

        dashboard.style.display =
            "none";

    }


    if (authPage) {

        authPage.style.display =
            "block";

    }


    if (loginEmail) {

        loginEmail.value = "";

    }


    if (loginPassword) {

        loginPassword.value = "";

    }


    if (loginMessage) {

        loginMessage.innerText = "";

    }

}


// ======================================================
// CHECK SAVED LOGIN
// ======================================================

window.addEventListener(
    "DOMContentLoaded",
    () => {

        const savedUser =
            localStorage.getItem(
                "battleArenaUser"
            );


        if (!savedUser) {

            return;

        }


        try {

            const user =
                JSON.parse(
                    savedUser
                );


            if (user.username) {

                showDashboard(
                    user.username
                );

            }

        } catch (error) {

            console.error(
                "SAVED LOGIN ERROR:",
                error
            );


            localStorage.removeItem(
                "battleArenaUser"
            );

        }

    }
);


// ======================================================
// GAME
// ======================================================

function startGame() {

    const gameMessage =
        document.getElementById(
            "gameMessage"
        );


    if (gameMessage) {

        gameMessage.innerText =
            "🎮 Battle starting...";

    }

}


function createRoom() {

    const gameMessage =
        document.getElementById(
            "gameMessage"
        );


    if (gameMessage) {

        gameMessage.innerText =
            "🏠 Room creation coming soon.";

    }

}


function joinRoom() {

    const gameMessage =
        document.getElementById(
            "gameMessage"
        );


    if (gameMessage) {

        gameMessage.innerText =
            "🚪 Enter a room code to join.";

    }

}


// ======================================================
// PROFILE
// ======================================================

function showProfile() {

    const savedUser =
        localStorage.getItem(
            "battleArenaUser"
        );


    if (!savedUser) {

        return;

    }


    try {

        const user =
            JSON.parse(
                savedUser
            );


        const gameMessage =
            document.getElementById(
                "gameMessage"
            );


        if (gameMessage) {

            gameMessage.innerText =
                "👤 Username: " +
                user.username +
                " | Email: " +
                user.email;

        }

    } catch (error) {

        console.error(
            "PROFILE ERROR:",
            error
        );

    }

}


// ======================================================
// LEADERBOARD
// ======================================================

function showLeaderboard() {

    const gameMessage =
        document.getElementById(
            "gameMessage"
        );


    if (gameMessage) {

        gameMessage.innerText =
            "🏆 Leaderboard coming soon.";

    }

}
```
