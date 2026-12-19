const savedName = localStorage.getItem("User Name");
const savedEmail = localStorage.getItem ("User Email");

if(!savedEmail){
    window.location.href = "login.html";
}

document.getElementById("username").value = savedName || 'Unknown Username';
document.getElementById("student-email").value = savedEmail;

/**
 * Gets the information stored in the local storage to fill up the username and email in the profile.
 */
document.getElementById("logout-btn").addEventListener("click", () => {
    localStorage.removeItem("User Name");
    localStorage.removeItem("User Email");
    window.location.href = "landingPage.html";
});