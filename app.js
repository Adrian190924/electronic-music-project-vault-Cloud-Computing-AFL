// 1. IMPORT FIREBASE SDKs
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getDatabase, ref, push, onValue, remove, update } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-database.js";

// 2. FIREBASE CONFIGURATION (Replace with your new project keys)
const firebaseConfig = {
    apiKey: "AIzaSyCuR303iEZ9XFgGI1LHXVk5xp_ev4rVqZ8",
    authDomain: "electronicmusicprojectvault.firebaseapp.com",
    
    // IMPORTANT: Include your regional URL (e.g., asia-southeast1 or asia-southeast2)
    databaseURL: "https://electronicmusicprojectvault-default-rtdb.asia-southeast1.firebasedatabase.app/", 
    
    projectId: "electronicmusicprojectvault",
    storageBucket: "electronicmusicprojectvault.firebasestorage.app",
    messagingSenderId: "542486475722",
    appId: "1:542486475722:web:886a1a79aea5e0b3491533"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);
const vaultRef = ref(database, 'music_projects');

// DOM Elements
const titleInput = document.getElementById("track-title");
const bpmInput = document.getElementById("target-bpm");
const genreInput = document.getElementById("track-genre");
const synthInput = document.getElementById("synth-preset");
const statusInput = document.getElementById("track-status");
const addBtn = document.getElementById("add-btn");
const trackList = document.getElementById("track-list");

// ==========================================
// C - CREATE: Add data to Firebase
// ==========================================
addBtn.addEventListener("click", () => {
    if (!titleInput.value || !bpmInput.value) {
        alert("Track Title and BPM are required!");
        return;
    }

    push(vaultRef, {
        title: titleInput.value,
        bpm: bpmInput.value,
        genre: genreInput.value,
        synth: synthInput.value || "TBD",
        status: statusInput.value
    }).then(() => {
        // Clear the input fields after successfully saving
        titleInput.value = "";
        bpmInput.value = "";
        synthInput.value = "";
    });
});

// ==========================================
// R - READ: Listen for real-time updates
// ==========================================
onValue(vaultRef, (snapshot) => {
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

// ==========================================
// U - UPDATE: Modify existing data
// ==========================================
// Note: We attach these to the 'window' object so the HTML buttons can access them from this module
window.updateTrack = function(id, oldStatus) {
    const newStatus = prompt("Update Project Status (e.g., Mixing, Mastering, Finished):", oldStatus);
    
    if (newStatus !== null && newStatus.trim() !== "") {
        const specificTrackRef = ref(database, 'music_projects/' + id);
        update(specificTrackRef, {
            status: newStatus
        });
    }
};

// ==========================================
// D - DELETE: Remove data from Firebase
// ==========================================
window.deleteTrack = function(id) {
    if (confirm("Are you sure you want to delete this track from the vault? This cannot be undone!")) {
        const specificTrackRef = ref(database, 'music_projects/' + id);
        remove(specificTrackRef);
    }
};