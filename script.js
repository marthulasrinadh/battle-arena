console.log("BATTLE ARENA SCRIPT LOADED");


// ==========================================
// REGISTER
// ==========================================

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
            "/register",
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


        const data = await response.json();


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

        console.error(error);

        message.innerText =
            "Server connection failed.";

    }
}


// ==========================================
// LOGIN
// ==========================================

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


    message.innerText = "Logging in...";


    if (!email || !password) {

        message.innerText =
            "Please enter email and password.";

        return;
    }


    try {

        // IMPORTANT:
        // Relative URL works on ANY public domain.

        const response = await fetch(
            "/login",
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


// ==========================================
// SHOW DASHBOARD
// ==========================================

function showDashboard(username) {

    document.getElementById(
        "authPage"
    ).style.display = "none";

    document.getElementById(
        "dashboard"
    ).style.display = "block";

    document.getElementById(
        "welcomePlayer"
    ).innerText =
        "Welcome, " + username + "!";

}


// ==========================================
// LOGOUT
// ==========================================

function logout() {

    localStorage.removeItem(
        "battleArenaUser"
    );

    document.getElementById(
        "dashboard"
    ).style.display = "none";

    document.getElementById(
        "authPage"
    ).style.display = "block";

    document.getElementById(
        "loginEmail"
    ).value = "";

    document.getElementById(
        "loginPassword"
    ).value = "";

    document.getElementById(
        "loginMessage"
    ).innerText = "";

}


// ==========================================
// CHECK SAVED LOGIN
// ==========================================

window.addEventListener(
    "DOMContentLoaded",
    () => {

        const savedUser =
            localStorage.getItem(
                "battleArenaUser"
            );

        if (savedUser) {

            try {

                const user =
                    JSON.parse(savedUser);

                showDashboard(
                    user.username
                );

            } catch (error) {

                localStorage.removeItem(
                    "battleArenaUser"
                );

            }

        }

    }
);


// ==========================================
// GAME BUTTONS
// ==========================================

function startGame() {

    document.getElementById(
        "gameMessage"
    ).innerText =
        "🎮 Battle starting...";

}


function createRoom() {

    document.getElementById(
        "gameMessage"
    ).innerText =
        "🏠 Room creation coming soon.";

}


function joinRoom() {

    document.getElementById(
        "gameMessage"
    ).innerText =
        "🚪 Enter a room code to join.";

}


function showProfile() {

    const savedUser =
        localStorage.getItem(
            "battleArenaUser"
        );

    if (!savedUser) return;

    const user =
        JSON.parse(savedUser);

    document.getElementById(
        "gameMessage"
    ).innerText =
        "👤 Username: " +
        user.username +
        " | Email: " +
        user.email;

}


function showLeaderboard() {

    document.getElementById(
        "gameMessage"
    ).innerText =
        "🏆 Leaderboard coming soon.";

}