// 1. IMPORT FIREBASE SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase, ref, push, onValue, remove, update } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendEmailVerification } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";

// 2. FIREBASE CONFIGURATION (Replace with your new project keys)
const firebaseConfig = {
    apiKey: "AIzaSyCuR303iEZ9XFgGI1LHXVk5xp_ev4rVqZ8",
    authDomain: "electronicmusicprojectvault.firebaseapp.com",
    databaseURL: "https://electronicmusicprojectvault-default-rtdb.asia-southeast1.firebasedatabase.app/",   
    projectId: "electronicmusicprojectvault",
    storageBucket: "electronicmusicprojectvault.firebasestorage.app",
    messagingSenderId: "542486475722",
    appId: "1:542486475722:web:886a1a79aea5e0b3491533"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const auth = getAuth(app);
const vaultRef = ref(database, 'music_projects');

// DOM Elements
const authSection = document.getElementById("auth-section");
const vaultSection = document.getElementById("vault-section");
const authMessage = document.getElementById("auth-message");
const userDisplay = document.getElementById("user-display");

// ==========================================
// AUTHENTICATION LOGIC
// ==========================================

// Register User
document.getElementById("register-btn").addEventListener("click", () => {
    const email = document.getElementById("reg-email").value;
    const password = document.getElementById("reg-password").value;

    if (!email || !password) {
        authMessage.innerText = "Please enter both an email and a password.";
        return;
    }

    authMessage.style.color = "#58a6ff"; 
    authMessage.innerText = "Registering studio access..."; 

    createUserWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            // THE WEBMAILER FEATURE
            sendEmailVerification(userCredential.user).then(() => {
                console.log("Verification email sent to:", userCredential.user.email);
                authMessage.style.color = "#2ea043"; // Green success color
                authMessage.innerText = "Success! Please check your email inbox to verify your account.";
            });
        })
        .catch((error) => {
            console.error("Firebase Error:", error);
            authMessage.style.color = "#da3633"; 
            authMessage.innerText = "Error: " + error.message;
        });
});

// Log In User
document.getElementById("login-btn").addEventListener("click", () => {
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    
    authMessage.style.color = "#58a6ff";
    authMessage.innerText = "Authenticating...";

    signInWithEmailAndPassword(auth, email, password)
        .catch((error) => { 
            authMessage.style.color = "#da3633";
            authMessage.innerText = "Login Failed: " + error.message; 
        });
});

// Log Out User
document.getElementById("logout-btn").addEventListener("click", () => {
    signOut(auth).then(() => {
        document.getElementById("login-password").value = "";
        document.getElementById("reg-password").value = "";
    });
});

// Auth State Listener (Controls UI Visibility automatically)
onAuthStateChanged(auth, (user) => {
    if (user) {
        // User is signed in: Show Vault, Hide Login
        authSection.style.display = "none";
        vaultSection.style.display = "block";
        userDisplay.innerText = "Producer: " + user.email;
        authMessage.innerText = "";
    } else {
        // User is signed out: Show Login, Hide Vault
        authSection.style.display = "block";
        vaultSection.style.display = "none";
        userDisplay.innerText = "";
    }
});

// ==========================================
// 6. VAULT CRUD LOGIC
// ==========================================

// CREATE
document.getElementById("add-btn").addEventListener("click", () => {
    const title = document.getElementById("track-title").value;
    const bpm = document.getElementById("target-bpm").value;
    
    if (!title || !bpm) {
        alert("Track Title and BPM are required!");
        return;
    }

    push(vaultRef, {
        title: title,
        bpm: bpm,
        genre: document.getElementById("track-genre").value,
        synth: document.getElementById("synth-preset").value || "TBD",
        status: document.getElementById("track-status").value
    }).then(() => {
        document.getElementById("track-title").value = "";
        document.getElementById("target-bpm").value = "";
        document.getElementById("synth-preset").value = "";
    });
});

// READ
onValue(vaultRef, (snapshot) => {
    const trackList = document.getElementById("track-list");
    trackList.innerHTML = ""; 
    const data = snapshot.val();

    if (data) {
        for (let key in data) {
            const track = data[key];
            let statusColor = track.status.includes("Finished") ? "#2ea043" : "#d29922";

            trackList.innerHTML += `
                <div class="track-card">
                    <div class="track-info">
                        <h3>${track.title}</h3>
                        <div style="margin-bottom: 10px;">
                            <span class="badge">BPM: ${track.bpm}</span>
                            <span class="badge">Genre: ${track.genre}</span>
                            <span class="badge">VST: ${track.synth}</span>
                        </div>
                        <p style="margin: 0; color: ${statusColor}; font-weight: bold; font-size: 0.9em;">
                            Status: ${track.status}
                        </p>
                    </div>
                    <div class="action-buttons">
                        <button class="edit-btn" onclick="updateTrack('${key}', '${track.status}')">Update Status</button>
                        <button class="delete-btn" onclick="deleteTrack('${key}')">Delete</button>
                    </div>
                </div>
            `;
        }
    } else {
        trackList.innerHTML = "<p style='color: #8b949e; text-align: center;'>No tracks in the vault yet. Start producing!</p>";
    }
});

// UPDATE
window.updateTrack = function(id, oldStatus) {
    const newStatus = prompt("Update Project Status (e.g., Mixing, Mastering, Finished):", oldStatus);
    if (newStatus !== null && newStatus.trim() !== "") {
        update(ref(database, 'music_projects/' + id), { status: newStatus });
    }
};

// DELETE
window.deleteTrack = function(id) {
    if (confirm("Delete this track from the vault? This cannot be undone!")) {
        remove(ref(database, 'music_projects/' + id));
    }
};