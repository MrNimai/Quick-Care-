// ১. তোর Firebase Config (আগেরটাই থাকবে)
const firebaseConfig = {
    apiKey: "AIzaSyCo9PzmkHnQzeY7oBX_Gn74hJ54n8xMcEI",
    authDomain: "quickcare-db.firebaseapp.com",
    databaseURL: "https://quickcare-db-default-rtdb.firebaseio.com",
    projectId: "quickcare-db",
    storageBucket: "quickcare-db.firebasestorage.app",
    messagingSenderId: "161053299112",
    appId: "1:161053299112:web:df26cb661727d7c4f28d9d"
};

firebase.initializeApp(firebaseConfig);
const database = firebase.database();

const searchBar = document.getElementById("searchBar");
const suggestionBox = document.getElementById("suggestionBox");
const directAnswerBox = document.getElementById("directAnswerBox");
const ansTitle = document.getElementById("ansTitle");
const ansBody = document.getElementById("ansBody");
const cardGrid = document.getElementById("cardGrid");

// ২. ডাটাবেস থেকে তথ্য নিয়ে কার্ড তৈরি করা (Real-time updates)
function generateCards() {
  database.ref("healthData").on("value", (snapshot) => {
    const data = snapshot.val();
    if (!cardGrid) return;
    cardGrid.innerHTML = "";

    if (data) {
      Object.keys(data).forEach((condition) => {
        const card = document.createElement("div");
        card.classList.add("card");
        card.innerHTML = `
                    <h3>${condition.toUpperCase()}</h3>
                    <p>Click learn more to see treatment routine.</p>
                    <button class="btn" onclick="openDetails('${condition}')">Learn More</button>
                `;
        cardGrid.appendChild(card);
      });
    }
  });
}

// ৩. ডিটেইলস দেখানোর মেইন ফাংশন
function openDetails(condition) {
  database
    .ref("healthData/" + condition)
    .once("value")
    .then((snapshot) => {
      const info = snapshot.val();
      if (info) {
        ansTitle.innerText = "Health Advice: " + condition.toUpperCase();
        ansBody.innerHTML = info;
        directAnswerBox.style.display = "block";
        suggestionBox.style.display = "none";
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
}

// ৪. সার্চ বার এবং সাজেশন বক্স ঠিক করা (এখানেই সমস্যা ছিল)
searchBar.addEventListener("input", function () {
  const input = this.value.toLowerCase().trim();
  suggestionBox.innerHTML = "";

  if (input.length > 0) {
    // ফায়ারবেস থেকে সব কি (Keys) তুলে আনা
    database
      .ref("healthData")
      .once("value")
      .then((snapshot) => {
        const data = snapshot.val();
        if (data) {
          let titles = Object.keys(data);
          let matches = titles.filter((t) => t.includes(input));

          if (matches.length > 0) {
            matches.forEach((title) => {
              let div = document.createElement("div");
              div.innerHTML = title;
              div.classList.add("suggestion-item");
              div.onclick = () => {
                searchBar.value = title;
                openDetails(title);
              };
              suggestionBox.appendChild(div);
            });
            suggestionBox.style.display = "block";
          } else {
            suggestionBox.style.display = "none";
          }
        }
      });
  } else {
    suggestionBox.style.display = "none";
    directAnswerBox.style.display = "none";
  }
});

// ৫. সার্চ বাটন ক্লিক করলে সরাসরি রেজাল্ট দেখানো
document.getElementById("searchBtn").onclick = function () {
  const query = searchBar.value.toLowerCase().trim();
  if (query) {
    openDetails(query);
  }
};

function closeAnswer() {
  directAnswerBox.style.display = "none";
  searchBar.value = "";
}

window.onload = generateCards;
// লগইন করা থাকলে ইউজার ইমেইল দেখাবে, না থাকলে লগইন বাটন দেখাবে
firebase.auth().onAuthStateChanged((user) => {
    const userSection = document.getElementById('userSection');
    const loginLink = document.getElementById('loginLink');
    const userEmail = document.getElementById('userEmail');

    if (user) {
        // ইউজার লগইন করা থাকলে
        userSection.style.display = 'flex';
        userSection.style.alignItems = 'center';
        loginLink.style.display = 'none';
        userEmail.innerText = user.email.split('@')[0]; // শুধু নামটুকু দেখাবে
    } else {
        // ইউজার লগইন না থাকলে
        userSection.style.display = 'none';
        loginLink.style.display = 'block';
    }
});

// লগআউট ফাংশন
function logout() {
    firebase.auth().signOut().then(() => {
        alert("লগআউট করা হয়েছে!");
        window.location.href = "page1.html";
    });
}
firebase.auth().onAuthStateChanged((user) => {
    const loginBtn = document.getElementById('loginBtn');
    const userProfile = document.getElementById('userProfile');
    const userInitial = document.getElementById('userInitial');

    if (user) {
        // লগইন করা থাকলে আইকন দেখাও
        loginBtn.style.display = 'none';
        userProfile.style.display = 'flex';
        // ইমেইলের প্রথম অক্ষর আইকনে দেখাবে
        userInitial.innerText = user.email.charAt(0).toUpperCase();
    } else {
        // লগইন না থাকলে লগইন বাটন দেখাও
        loginBtn.style.display = 'block';
        userProfile.style.display = 'none';
    }
});

function logout() {
    firebase.auth().signOut().then(() => {
        window.location.href = "login.html";
    });
}
