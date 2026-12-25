<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>S.A.T.S.E – SELF-ACCESS SELF-EXCLUSION (Educational Demo)</title>
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">

<style>
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    padding: 1.5rem;
    padding-bottom: 5rem;
    font-family: 'Inter', sans-serif;
    background: linear-gradient(135deg, #0f2027, #203a43, #2c5364);
    color: #f2f6f9;
    min-height: 100vh;
}

.container {
    max-width: 1100px;
    margin: auto;
    background: #0f1720;
    padding: 2rem;
    border-radius: 22px;
    box-shadow: 0 0 60px rgba(0,0,0,.6);
}

h1, h2 {
    text-align: center;
    margin-top: 0;
}

.subtitle {
    text-align: center;
    color: #a9c7da;
    margin-bottom: 2rem;
}

.disclaimer {
    background: #12202d;
    padding: 1rem;
    border-radius: 10px;
    margin-bottom: 1.5rem;
    font-size: .9rem;
    color: #cfe3f0;
    line-height: 1.4;
}

/* NAVIGATION TABS */
nav {
    display: flex;
    justify-content: center;
    gap: .6rem;
    margin-bottom: 2rem;
    flex-wrap: wrap;
}

nav button {
    padding: .8rem 1.2rem;
    border: none;
    border-radius: 12px;
    background: #223646;
    color: #eaf2f8;
    cursor: pointer;
    font-size: 0.9rem;
    font-family: inherit;
    transition: background 0.2s;
}

nav button.active {
    background: linear-gradient(45deg, #4fc3f7, #2a9df4);
    color: #0b1a24;
    font-weight: 700;
}

/* SECTIONS & FORM ELEMENTS */
section {
    display: none;
}

section.active {
    display: block;
}

fieldset {
    border: 1px solid #334b5f;
    border-radius: 16px;
    padding: 1.4rem;
    margin-bottom: 1.8rem;
}

legend {
    font-weight: 700;
    padding: 0 0.5rem;
}

label {
    display: block;
    margin: .6rem 0 .25rem 0;
}

input[type="text"],
input[type="date"],
select {
    width: 100%;
    padding: .75rem;
    margin-top: .25rem;
    border-radius: 10px;
    border: 1px solid #4a5f72;
    background: #162432;
    color: #f2f6f9;
    font-size: 1rem;
    font-family: inherit;
}

.checkbox-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: .6rem;
    margin-top: 0.5rem;
}

.checkbox-grid label {
    margin: 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: rgba(255,255,255,0.02);
    padding: 8px 12px;
    border-radius: 8px;
    cursor: pointer;
}

button.primary {
    display: inline-block;
    width: 100%;
    padding: 1rem 1.5rem;
    font-size: 1rem;
    font-weight: 700;
    border: none;
    border-radius: 12px;
    background: linear-gradient(45deg, #4fc3f7, #2a9df4);
    color: #0b1a24;
    cursor: pointer;
    margin-top: 1rem;
    font-family: inherit;
}

.note {
    font-size: .85rem;
    color: #b3c9da;
}

#celebration {
    display: none;
    text-align: center;
    margin-top: 2rem;
    animation: pop .6s ease;
}

@keyframes pop {
    from { transform: scale(.7); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
}

/* LOGIN SCREEN */
#loginScreen {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(15,32,39,.95);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 999;
    padding: 1rem;
}

.loginBox {
    background: #0f1720;
    padding: 2rem;
    border-radius: 18px;
    box-shadow: 0 0 40px rgba(0,0,0,.6);
    width: 100%;
    max-width: 360px;
    text-align: center;
}

.loginBox input {
    margin-bottom: 1rem;
}

/* TABLES & RESPONSIVE WRAPPER */
.table-wrapper {
    width: 100%;
    overflow-x: auto;
    margin-top: 1rem;
    border-radius: 8px;
    border: 1px solid #334b5f;
}

table {
    width: 100%;
    border-collapse: collapse;
    min-width: 500px;
}

th, td {
    text-align: left;
    padding: 12px;
    border-bottom: 1px solid #334b5f;
}

th {
    background: #162432;
}

/* CHAT BOX RESPONSIVE FIX */
.chat-input-group {
    display: flex;
    gap: 8px;
    margin-top: 10px;
}

.chat-input-group input {
    flex: 1;
    margin: 0;
}

.chat-input-group button {
    width: 90px;
    margin: 0;
    padding: .75rem;
}

#adBanner {
    display: none;
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    background: #223646;
    color: #f2f6f9;
    padding: 1rem;
    text-align: center;
    z-index: 500;
    border-top: 1px solid #334b5f;
    box-shadow: 0 -4px 15px rgba(0,0,0,0.3);
}

/* MOBILE SPECIFIC MEDIA QUERY */
@media (max-width: 600px) {
    body {
        padding: .75rem;
        padding-bottom: 5.5rem;
    }

    .container {
        padding: 1.25rem;
        border-radius: 16px;
    }

    nav {
        gap: .4rem;
    }

    nav button {
        flex: 1 1 calc(50% - .4rem);
        padding: .75rem .5rem;
        font-size: .82rem;
        text-align: center;
    }

    fieldset {
        padding: 1rem;
    }

    .checkbox-grid {
        grid-template-columns: 1fr;
    }
}
</style>
</head>

<body>

<!-- Login Screen -->
<div id="loginScreen">
<div class="loginBox">
<h2>SELF-ACCESS </h2>
<h3>SELF-EXCLUSION</h3>
<p class="note">Educational prototype – no real accounts</p>

<label style="text-align: left;">Your Name</label>
<input type="text" id="loginName">

<button class="primary" onclick="login()">SELF-EXCLUDE</button>
</div>
</div>

<!-- Main Container -->
<div class="container">

<h1>S.A.S.E</h1>
<p class="subtitle">SELF-ACCESS TO SELF-EXCLUSION – Awareness Prototype</p>

<div class="disclaimer">
<strong>Educational Demonstration:</strong><br>
This interface is a front-end prototype showing how a unified self-exclusion portal could work.
No information entered here is stored, transmitted, or connected to any real service, YET.
</div>

<!-- Navigation Tabs -->
<nav>
<button id="tabDash" class="active">Dashboard</button>
<button id="tabForm">Self-Exclude</button>
<button id="tabVenues">Add Venue</button>
<button id="tabNotify">Notify Venue</button>
<button id="tabHistory">History</button>
<button id="tabTrack">Track Data</button>
<button id="tabSupport">Support</button>
<button id="tabConsent">Ads Consent</button>
<button id="tabfreedom">Pin Protected Slots</button>
</nav>

<!-- Dashboard -->
<section id="dash" class="active">
<h2>Dashboard (Demo)</h2>
<fieldset>
<p><strong>Name:</strong> <span id="memberName"></span></p>
<p><strong>Demo Account:</strong> <span id="accountNumber"></span></p>
<p><strong>Status:</strong> <span id="status">Not Self-Excluded</span></p>
<p><strong>Time Remaining:</strong> <span id="countdown">-</span></p>
<p class="note">Prototype only</p>
</fieldset>
</section>

<!-- Self-Exclusion Form -->
<section id="form">
<h2>Self-Exclusion Request (Demo)</h2>

<fieldset>
<label>Full Name</label>
<input type="text" id="formName">

<label>Date of Birth</label>
<input type="date" id="dob">

<label>Address</label>
<input type="text" id="address">
</fieldset>

<fieldset>
<legend>Selection Criteria</legend>
<div class="checkbox-grid">
<label><input type="checkbox"> All Gambling</label>
<label><input type="checkbox"> AGCs (Adult Gaming Centres)</label>
<label><input type="checkbox"> Bookmakers / Betting Shops</label>
<label><input type="checkbox"> Casinos</label>
<label><input type="checkbox"> Bingo Halls</label>
<label><input type="checkbox"> High Street Machines</label>
<label><input type="checkbox"> Pubs</label>
<label><input type="checkbox"> Service Stations</label>
<label><input type="checkbox"> Family Entertainment Centres</label>
<label><input type="checkbox"> Horse Racing / Tote</label>
<label><input type="checkbox"> GAMSTOP (UK National Online Exclusion)</label>
<label><input type="checkbox"> Device Blocking Software (Gamban, BetBlocker, etc.)</label>
<label><input type="checkbox"> Bank / Payment Card Gambling Block</label>
</div>
</fieldset>

<fieldset>
<label>Exclusion Duration</label>
<select id="duration">
<option>6 months</option>
<option>1 year</option>
<option selected>5 years</option>
<option>Indefinite</option>
</select>
</fieldset>

<button class="primary" onclick="submitExclusion()">Submit Request</button>
<button class="primary" onclick="downloadPDF()">Download Demo Certificate</button>

<div id="celebration">
<h2>Request Recorded (Demo)</h2>
<p class="note">Prototype demonstration complete.</p>
</div>
</section>

<!-- Add Venue -->
<section id="venues">
<h2>Add Venue (Demo)</h2>
<fieldset>
<label>Venue Type</label>
<select id="venueType">
<option>BOOKIES</option>
<option>AGC/FEC</option>
<option>CASINO</option>
<option>BINGO</option>
</select>

<label>Venue Address</label>
<input type="text" id="venueName">

<button class="primary" onclick="addVenue()">Add Venue</button>
</fieldset>
</section>

<!-- Notify Venue -->
<section id="notify">
<h2>Notify Venue (Demo)</h2>
<fieldset>
<label>ALERT A STORE YOU'RE IN TOWN SHOPPING</label>
<select id="notifyVenueSelect"></select>
<button class="primary" onclick="notifyVenue()">ALERT VENUE</button>
<p id="notifyMsg" class="note"></p>
</fieldset>
</section>

<!-- History -->
<section id="history">
<h2>Activity History</h2>
<div class="table-wrapper">
<table>
<thead>
<tr>
<th>Action</th>
<th>Details</th>
<th>Date</th>
</tr>
</thead>
<tbody id="historyLog"></tbody>
</table>
</div>
</section>

<!-- Track Data Tab -->
<section id="track">
<h2>Track Self-Exclusion Data</h2>
<div class="table-wrapper">
<table>
<thead>
<tr>
<th>Name</th>
<th>Status</th>
<th>Duration</th>
<th>Expiry / Renewal Date</th>
</tr>
</thead>
<tbody id="trackDataLog"></tbody>
</table>
</div>
</section>

<!-- Support with Live Chat -->
<section id="support">
<h2>Support</h2>
<fieldset>
<button class="primary" onclick="openChat()">Get Live Assistance</button>

<div id="chatBox" style="display:none;margin-top:1rem;padding:1rem;background:#162432;border-radius:12px;max-height:300px;overflow-y:auto;">
    <div id="chatMessages" style="max-height:180px;overflow-y:auto;margin-bottom:8px;"></div>
    <div class="chat-input-group">
        <input type="text" id="chatInput" placeholder="Type a message...">
        <button class="primary" onclick="sendMessage()">Send</button>
    </div>
</div>

<div id="supportBox" style="display:none;margin-top:1rem;">
<p>Support Resources:</p>
<ul>
<li>National Helpline Services</li>
<li>Support Organizations</li>
<li>Local Services</li>
</ul>
</div>
</fieldset>
</section>

<!-- Ads Consent Section -->
<section id="consent">
<h2>Gambling Advertisements Consent</h2>
<fieldset>
<p>You can choose whether you want to be shown gambling-related advertisements.</p>
<label><input type="radio" name="adsConsent" value="yes"> I consent to receive gambling ads</label>
<label><input type="radio" name="adsConsent" value="no"> I do NOT consent to receive gambling ads</label>
<button class="primary" onclick="saveConsent()">Save Preference</button>
<p id="consentMsg" class="note"></p>
</fieldset>
</section>

<!-- Freedom Section -->
<section id="freedom">
    <h2 style="color: #20C20E;">FREEDOM: SECURE PIN SLOTS</h2>
    <fieldset>
        <legend style="color: #20C20E;">Access Control</legend>
        <p>Select a mode below and click "Save & Open Page" to launch it.</p>
        
        <label>
            <input type="radio" name="FREEDOM" value="customer" checked> Customer Mode
        </label>
        <label>
            <input type="radio" name="FREEDOM" value="staff"> Staff Mode
        </label>
        <label>
            <input type="radio" name="FREEDOM" value="online"> Online
        </label>
        <br>
        <button class="primary" onclick="saveFreedom()">Save & Open Page</button>
        <p id="freedomMsg" class="note"></p>
    </fieldset>
</section>

</div>

<div id="adBanner">
    Responsible Gaming Resources Available 24/7.
</div>

<script>
let member="";
let account="";
let expiryDate;
let historyData=[];
let venues=[];
let trackData=[];
let adsConsent = localStorage.getItem("adsConsent") || "yes";

// FREEDOM
function saveFreedom() {
    const radios = document.getElementsByName("FREEDOM");
    let choice = "";

    radios.forEach(radio => {
        if (radio.checked) choice = radio.value;
    });

    const modes = {
        customer: {
            label: "Customer Mode",
            url: "https://pin-protected-slots-sim-customer.onrender.com/"
        },
        staff: {
            label: "Staff Mode",
            url: "https://pin-protected-slots-sim-staff.onrender.com/"
        },
        online: {
            label: "Online",
            url: "https://national-gambling-app.onrender.com/"
        }
    };

    if (modes[choice]) {
        const selected = modes[choice];
        logHistory("Freedom Link", "Opened " + selected.label);
        window.open(selected.url, "_blank");
        document.getElementById("freedomMsg").innerText = "Opening " + selected.label + "...";
    } else {
        document.getElementById("freedomMsg").innerText = "Please select a mode.";
    }
}

// LOGIN
function login(){
    const name=document.getElementById("loginName").value.trim();
    if(!name){ alert("Enter your name"); return; }
    member=name;
    account="DEMO-"+Math.floor(100000+Math.random()*900000);
    document.getElementById("memberName").innerText=member;
    document.getElementById("accountNumber").innerText=account;
    document.getElementById("loginScreen").style.display="none";
    document.getElementById("formName").value=member;
    logHistory("Login","Accessed demo portal");
    updateAdsBanner();
}

// SELF-EXCLUSION
function submitExclusion(){
    const dur=document.getElementById("duration").value;
    expiryDate=new Date();
    expiryDate.setFullYear(expiryDate.getFullYear() + (dur.includes("6")?0.5: dur.includes("1")?1: dur.includes("5")?5:100));
    document.getElementById("status").innerText="Self-Excluded ("+dur+")";
    document.getElementById("status").style.color="#4fc3f7";
    updateCountdown();
    setInterval(updateCountdown,1000);
    document.getElementById("celebration").style.display="block";

    trackData.push({name: member, status: "Self-Excluded", duration: dur, expiry: expiryDate.toLocaleDateString()});
    renderTrackData();
    logHistory("Exclusion Submitted", dur + " | Expires: " + expiryDate.toLocaleDateString());
}

// COUNTDOWN
function updateCountdown(){
    if(!expiryDate){ document.getElementById("countdown").innerText="-"; return; }
    const now=new Date();
    const diff=expiryDate-now;
    if(diff<=0){ document.getElementById("countdown").innerText="Expired"; return; }
    const days=Math.floor(diff/(1000*60*60*24));
    const hours=Math.floor((diff/(1000*60*60))%24);
    const mins=Math.floor((diff/(1000*60))%60);
    document.getElementById("countdown").innerText=days+" days "+hours+" hours "+mins+" mins";
}

// VENUES
function addVenue(){
    const type=document.getElementById("venueType").value;
    const name=document.getElementById("venueName").value.trim();
    if(!name){ alert("Enter venue name"); return; }
    venues.push({type,name});
    renderVenueSelect();
    document.getElementById("venueName").value="";
    logHistory("Venue Added", type+" – "+name);
}

function renderVenueSelect(){
    const sel=document.getElementById("notifyVenueSelect");
    sel.innerHTML="";
    venues.forEach((v,i)=>{
        sel.innerHTML+=`<option value="${i}">${v.type} – ${v.name}</option>`;
    });
}

function notifyVenue(){
    const idx=document.getElementById("notifyVenueSelect").value;
    if(idx===""||venues.length===0){ alert("Add venue first"); return; }
    const venue=venues[idx];
    document.getElementById("notifyMsg").innerText=`Demo notification recorded for ${venue.type} – ${venue.name}`;
    logHistory("Venue Notified",venue.type+" – "+venue.name);
}

// SUPPORT
function openChat(){
    const chatBox = document.getElementById("chatBox"); 
    chatBox.style.display = "block"; 
    logHistory("Support Accessed", "Opened live chat demo");
}

function sendMessage(){
    const input = document.getElementById("chatInput"); 
    const msg = input.value.trim(); 
    if (!msg) return; 
    
    const chatMessages = document.getElementById("chatMessages"); 
    const userMsg = document.createElement("div"); 
    userMsg.style.color="#4fc3f7"; 
    userMsg.style.margin="5px 0"; 
    userMsg.textContent="You: "+msg; 
    chatMessages.appendChild(userMsg); 
    chatMessages.scrollTop=chatMessages.scrollHeight; 
    input.value=""; 
    
    setTimeout(()=>{
        const supportMsg = document.createElement("div"); 
        supportMsg.style.color="#f2f6f9"; 
        supportMsg.style.margin="5px 0"; 
        supportMsg.textContent="Support: Demo response – glad you reached out!"; 
        chatMessages.appendChild(supportMsg); 
        chatMessages.scrollTop=chatMessages.scrollHeight; 
        logHistory("Support Message Sent", msg); 
        logHistory("Support Message Received", "Demo response");
    }, 1000);
}

// HISTORY
function logHistory(action, details){
    const now=new Date().toLocaleString();
    historyData.push({action,details,now});
    renderHistory();
}

function renderHistory(){
    const table=document.getElementById("historyLog");
    table.innerHTML="";
    historyData.forEach(item=>{
        table.innerHTML+=`<tr><td>${item.action}</td><td>${item.details}</td><td>${item.now}</td></tr>`;
    });
}

// ADS CONSENT
function saveConsent(){
    const radios = document.getElementsByName("adsConsent");
    radios.forEach(radio => {
        if(radio.checked){
            adsConsent = radio.value;
            localStorage.setItem("adsConsent", adsConsent);
            document.getElementById("consentMsg").innerText = 
                "Preference saved: " + (adsConsent === "yes" ? "Consenting to ads" : "Opted out of ads");
            logHistory("Ads Consent Updated", adsConsent);
            updateAdsBanner();
        }
    });
}

function updateAdsBanner(){
    const banner = document.getElementById("adBanner");
    banner.style.display = adsConsent === "yes" ? "block" : "none";
}

// TRACK DATA
function renderTrackData(){
    const tbody=document.getElementById("trackDataLog");
    tbody.innerHTML="";
    trackData.forEach(item=>{
        tbody.innerHTML+=`<tr><td>${item.name}</td><td>${item.status}</td><td>${item.duration}</td><td>${item.expiry}</td></tr>`;
    });
}

// SET ADS CONSENT RADIO ON LOAD
window.onload = () => {
    const radios = document.getElementsByName("adsConsent");
    radios.forEach(radio => {
        if(radio.value === adsConsent) radio.checked = true;
    });
    updateAdsBanner();
};

// TABS
const tabs={
    tabDash:"dash",
    tabForm:"form",
    tabVenues:"venues",
    tabNotify:"notify",
    tabHistory:"history",
    tabTrack:"track",
    tabSupport:"support",
    tabConsent:"consent",
    tabfreedom:"freedom"
};

Object.keys(tabs).forEach(id=>{
    document.getElementById(id).onclick=function(){
        document.querySelectorAll("section").forEach(s=>s.classList.remove("active"));
        document.getElementById(tabs[id]).classList.add("active");
        document.querySelectorAll("nav button").forEach(b=>b.classList.remove("active"));
        this.classList.add("active");
    }
});
</script>
</body>
</html>
