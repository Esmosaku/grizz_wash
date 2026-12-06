const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");
const messageErr = document.getElementById("message");

async function submitAuth(endpoint, payload, redirectURL) {
    const res = await fetch (endpoint, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(payload)
    });

    const data = await res.json();

    if(!res.ok){
        messageErr.style.color = "black";
        messageErr.textContent = data.error || "Something went wrong";
        return;
    }

    /* Store the name and email locally for when the user switches screen */
    if(endpoint == "/api/logins"){
        localStorage.setItem("User Name", data.name);
        localStorage.setItem("User Email", data.email);
    }
    
    window.location.href = redirectURL;
};

if(loginForm){
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;
        submitAuth("/api/logins", {email, password}, "main.html");
    });
}

if(signupForm){
    signupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("name").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;
        const confirm = document.getElementById("confirm-password").value;

        if(password != confirm){
            messageErr.style.color = "black";
            messageErr.textContent = "Passwords do not match";
            return;
        }

        submitAuth("/api/signups", {name, email, password}, "login.html");
    });
}

