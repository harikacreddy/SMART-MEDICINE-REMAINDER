const form = document.getElementById("addForm");

let medicines = JSON.parse(
  localStorage.getItem("careMateMedicines") || "[]"
);

let history = JSON.parse(
  localStorage.getItem("careMateHistory") || "[]"
);

let notified = JSON.parse(
  localStorage.getItem("careMateNotified") || "[]"
);

document.getElementById("today").textContent =
  new Date().toDateString();

function saveData() {
  localStorage.setItem(
    "careMateMedicines",
    JSON.stringify(medicines)
  );

  localStorage.setItem(
    "careMateHistory",
    JSON.stringify(history)
  );

  localStorage.setItem(
    "careMateNotified",
    JSON.stringify(notified)
  );
}

function showAddForm() {
  document.getElementById("medicineForm")
    .scrollIntoView({ behavior: "smooth" });
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const name = document.getElementById("medicineName").value.trim();
  const instructions = document.getElementById("instructions").value;
  const time = document.getElementById("medicineTime").value;
  const photo = document.getElementById("medicinePhoto").files[0];

  const saveMedicine = (photoData = "") => {
    medicines.push({
      id: Date.now() + Math.random(),
      name,
      instructions,
      time,
      photo: photoData
    });

    saveData();
    displayMedicines();
    form.reset();

    alert("Medicine reminder added successfully! 💚");
  };

  if (photo) {
    const reader = new FileReader();

    reader.onload = function() {
      saveMedicine(reader.result);
    };

    reader.readAsDataURL(photo);
  } else {
    saveMedicine();
  }
});

function displayMedicines() {
  const list = document.getElementById("medicineList");
  list.innerHTML = "";

  if (medicines.length === 0) {
    list.innerHTML =
      '<p class="empty">No medicines added yet.</p>';
    return;
  }

  medicines.sort((a, b) => a.time.localeCompare(b.time));

  medicines.forEach(med => {
    const card = document.createElement("div");
    card.className = "medicine-card";

    const title = document.createElement("h3");
    title.textContent = "💊 " + med.name;

    const time = document.createElement("p");
    time.textContent = "⏰ Reminder: " + med.time;

    const instruction = document.createElement("p");
    instruction.textContent =
      "Instructions: " + (med.instructions || "Follow prescription");

    card.append(title, time, instruction);

    if (med.photo) {
      const img = document.createElement("img");
      img.src = med.photo;
      img.alt = "Saved medicine reference photo";
      card.appendChild(img);
    }

    const speak = document.createElement("button");
    speak.textContent = "🔊 Listen";
    speak.onclick = () => speakText(
      "Your medicine is " + med.name +
      ". Reminder time is " + med.time
    );

    const done = document.createElement("button");
    done.textContent = "✅ Mark Taken";
    done.onclick = () => markTaken(med.id);

    const remove = document.createElement("button");
    remove.textContent = "🗑 Delete";
    remove.onclick = () => deleteMedicine(med.id);

    card.append(speak, done, remove);
    list.appendChild(card);
  });
}

function markTaken(id) {
  const med = medicines.find(m => m.id === id);
  if (!med) return;

  const today = new Date().toLocaleDateString();

  history.unshift({
    name: med.name,
    time: med.time,
    date: today,
    status: "Marked as taken"
  });

  saveData();
  displayHistory();

  alert("Recorded as taken. Thank you! 💚");
}

function deleteMedicine(id) {
  if (!confirm("Delete this medicine reminder?")) return;

  medicines = medicines.filter(m => m.id !== id);
  saveData();
  displayMedicines();
}

function displayHistory() {
  const list = document.getElementById("historyList");
  list.innerHTML = "";

  const today = new Date().toLocaleDateString();

  const todaysHistory = history.filter(item =>
    item.date === today
  );

  if (todaysHistory.length === 0) {
    list.textContent = "No completed reminders yet.";
    return;
  }

  todaysHistory.forEach(item => {
    const p = document.createElement("p");
    p.textContent =
      "✅ " + item.name + " - " + item.time +
      " - " + item.status;

    list.appendChild(p);
  });
}

function speakText(message) {
  if (!("speechSynthesis" in window)) {
    alert("Voice feature is not supported in this browser.");
    return;
  }

  speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(message);
  speech.lang = "en-IN";
  speech.rate = 0.85;

  speechSynthesis.speak(speech);
}

function readWelcome() {
  speakText(
    "Welcome to CareMate. Your friendly medicine reminder."
  );
}

function speakMessage() {
  speakText(
    "Please follow your doctor's prescription. " +
    "Your health matters. Have a wonderful day."
  );
}

function toggleText() {
  document.body.classList.toggle("large-text");
}

function toggleContrast() {
  document.body.classList.toggle("high-contrast");
}

// Request notification permission
async function enableNotifications() {
  if (!("Notification" in window)) return;

  if (Notification.permission === "default") {
    await Notification.requestPermission();
  }
}

// Check reminder times while the app is open
function checkReminders() {
  const now = new Date();

  const currentTime =
    String(now.getHours()).padStart(2, "0") + ":" +
    String(now.getMinutes()).padStart(2, "0");

  const today = now.toLocaleDateString();

  medicines.forEach(med => {
    const key = today + "_" + med.id;

    if (med.time === currentTime && !notified.includes(key)) {
      notified.push(key);
      saveData();

      speakText("Medicine reminder. It is time to check " + med.name);

      if ("Notification" in window &&
          Notification.permission === "granted") {
        new Notification("💊 CareMate Reminder", {
          body: "Reminder for " + med.name +
            ". Please follow your prescription."
        });
      } else {
        alert("💊 Medicine reminder: " + med.name);
      }
    }
  });
}

enableNotifications();

setInterval(checkReminders, 15000);

displayMedicines();
displayHistory();const translations = {
  en: {
    welcome: "Hello! Welcome to CareMate",
    subtitle: "Your friendly companion for managing daily medicines.",
    add: "Add Your Medicine",
    name: "Medicine name",
    instructions: "Medicine instructions",
    time: "Reminder time",
    photo: "Medicine photo (optional)",
    save: "Save Medicine ❤️",
    reminders: "Your Medicine Reminders",
    history: "Today's Medicine History",
    support: "A Little Reminder",
    message: "Take your medicines according to your doctor's prescription.",
    listen: "Listen",
    empty: "No medicines added yet.",
    taken: "Mark Taken",
    delete: "Delete",
    added: "Medicine reminder added successfully!",
    language: "Your selected language will be used throughout the app."
  },

  kn: {
    welcome: "ನಮಸ್ಕಾರ! ಕೇರ್‌ಮೇಟ್‌ಗೆ ಸ್ವಾಗತ",
    subtitle: "ನಿಮ್ಮ ದೈನಂದಿನ ಔಷಧಿಗಳನ್ನು ನಿರ್ವಹಿಸಲು ನಿಮ್ಮ ಸಹಾಯಕ.",
    add: "ಔಷಧಿಯನ್ನು ಸೇರಿಸಿ",
    name: "ಔಷಧಿಯ ಹೆಸರು",
    instructions: "ಔಷಧಿಯ ಸೂಚನೆಗಳು",
    time: "ನೆನಪಿಸುವ ಸಮಯ",
    photo: "ಔಷಧಿಯ ಫೋಟೋ (ಐಚ್ಛಿಕ)",
    save: "ಔಷಧಿಯನ್ನು ಉಳಿಸಿ ❤️",
    reminders: "ನಿಮ್ಮ ಔಷಧಿ ನೆನಪುಗಳು",
    history: "ಇಂದಿನ ಔಷಧಿ ಇತಿಹಾಸ",
    support: "ಒಂದು ಸಣ್ಣ ನೆನಪು",
    message: "ವೈದ್ಯರ ಸೂಚನೆಯಂತೆ ನಿಮ್ಮ ಔಷಧಿಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ.",
    listen: "ಕೇಳಿ",
    empty: "ಇನ್ನೂ ಯಾವುದೇ ಔಷಧಿ ಸೇರಿಸಿಲ್ಲ.",
    taken: "ತೆಗೆದುಕೊಂಡಿದ್ದೇನೆ",
    delete: "ಅಳಿಸಿ",
    added: "ಔಷಧಿ ನೆನಪನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಸೇರಿಸಲಾಗಿದೆ!",
    language: "ಆಯ್ಕೆ ಮಾಡಿದ ಭಾಷೆಯನ್ನು ಅಪ್ಲಿಕೇಶನ್‌ನಲ್ಲಿ ಬಳಸಲಾಗುತ್ತದೆ."
  },

  hi: {
    welcome: "नमस्ते! केयरमेट में आपका स्वागत है",
    subtitle: "आपकी दवाओं को व्यवस्थित करने में आपका साथी।",
    add: "दवा जोड़ें",
    name: "दवा का नाम",
    instructions: "दवा के निर्देश",
    time: "याद दिलाने का समय",
    photo: "दवा की फोटो (वैकल्पिक)",
    save: "दवा सेव करें ❤️",
    reminders: "आपकी दवा की याद दिलाने वाली सूचनाएँ",
    history: "आज की दवा का इतिहास",
    support: "एक छोटी सी याद",
    message: "डॉक्टर के निर्देश के अनुसार दवाएँ लें।",
    listen: "सुनें",
    empty: "अभी तक कोई दवा नहीं जोड़ी गई है।",
    taken: "ले ली",
    delete: "हटाएँ",
    added: "दवा की याद सफलतापूर्वक जोड़ दी गई!",
    language: "चुनी गई भाषा पूरे ऐप में इस्तेमाल होगी।"
  },

  te: {
    welcome: "నమస్కారం! కేర్‌మేట్‌కు స్వాగతం",
    subtitle: "మీ రోజువారీ మందులను నిర్వహించడానికి మీ సహాయకుడు.",
    add: "మందును జోడించండి",
    name: "మందు పేరు",
    instructions: "మందు సూచనలు",
    time: "గుర్తు చేసే సమయం",
    photo: "మందు ఫోటో (ఐచ్ఛికం)",
    save: "మందును సేవ్ చేయండి ❤️",
    reminders: "మీ మందుల రిమైండర్లు",
    history: "నేటి మందుల చరిత్ర",
    support: "ఒక చిన్న గుర్తింపు",
    message: "డాక్టర్ సూచనల ప్రకారం మందులు తీసుకోండి.",
    listen: "వినండి",
    empty: "ఇంకా మందులు జోడించలేదు.",
    taken: "తీసుకున్నాను",
    delete: "తొలగించండి",
    added: "మందు రిమైండర్ విజయవంతంగా జోడించబడింది!",
    language: "ఎంచుకున్న భాష యాప్ అంతటా ఉపయోగించబడుతుంది."
  },

  ta: {
    welcome: "வணக்கம்! கேர்மேட்டிற்கு வரவேற்கிறோம்",
    subtitle: "உங்கள் தினசரி மருந்துகளை நிர்வகிக்க உதவும் நண்பன்.",
    add: "மருந்தைச் சேர்க்கவும்",
    name: "மருந்தின் பெயர்",
    instructions: "மருந்து வழிமுறைகள்",
    time: "நினைவூட்டும் நேரம்",
    photo: "மருந்து புகைப்படம் (விருப்பம்)",
    save: "மருந்தைச் சேமிக்கவும் ❤️",
    reminders: "உங்கள் மருந்து நினைவூட்டல்கள்",
    history: "இன்றைய மருந்து வரலாறு",
    support: "ஒரு சிறிய நினைவூட்டல்",
    message: "மருத்துவரின் அறிவுறுத்தலின்படி மருந்துகளை எடுத்துக்கொள்ளுங்கள்.",
    listen: "கேளுங்கள்",
    empty: "இதுவரை மருந்துகள் சேர்க்கப்படவில்லை.",
    taken: "எடுத்துக்கொண்டேன்",
    delete: "நீக்கவும்",
    added: "மருந்து நினைவூட்டல் வெற்றிகரமாகச் சேர்க்கப்பட்டது!",
    language: "தேர்ந்தெடுத்த மொழி செயலி முழுவதும் பயன்படுத்தப்படும்."
  }
};

const languageCodes = {
  en: "en-IN",
  kn: "kn-IN",
  hi: "hi-IN",
  te: "te-IN",
  ta: "ta-IN"
};

function changeLanguage() {
  const lang =
    document.getElementById("languageSelect").value;

  localStorage.setItem("careMateLanguage", lang);

  const t = translations[lang];

  document.querySelector(".welcome h1").textContent =
    t.welcome;

  document.querySelector(".welcome > p:not(.tagline)")
    .textContent = t.subtitle;

  document.querySelector(".form-card h2").textContent =
    "💊 " + t.add;

  const labels = document.querySelectorAll(
    "#addForm label"
  );

  const labelKeys = [
    "name", "instructions", "time", "photo"
  ];

  labels.forEach((label, index) => {
    label.textContent = t[labelKeys[index]];
  });

  document.querySelector(".add-btn").textContent =
    t.save;

  document.querySelector(".reminders h2").textContent =
    "⏰ " + t.reminders;

  document.querySelector(".history h2").textContent =
    "📖 " + t.history;

  document.querySelector(".support h2").textContent =
    "🌼 " + t.support;

  document.querySelector(".support p").textContent =
    t.message;

  document.getElementById("languageMessage").textContent =
    t.language;

  displayMedicines();
  displayHistory();
}

function speakWelcome() {
  const lang =
    document.getElementById("languageSelect").value;

  speakText(translations[lang].welcome);
}

// Use the selected language for voice announcements.
const originalSpeakText = speakText;

speakText = function(message) {
  if (!("speechSynthesis" in window)) {
    alert("Voice feature is not supported.");
    return;
  }

  speechSynthesis.cancel();

  const lang =
    localStorage.getItem("careMateLanguage") || "en";

  const speech = new SpeechSynthesisUtterance(message);

  speech.lang = languageCodes[lang];
  speech.rate = 0.85;

  speechSynthesis.speak(speech);
};

// Restore saved language when app opens.
const savedLanguage =
  localStorage.getItem("careMateLanguage") || "en";

document.getElementById("languageSelect").value =
  savedLanguage;

changeLanguage();
function startVoiceAssistant() {

  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    document.getElementById("voiceResult").textContent =
      "Voice recognition is not supported in this browser.";
    return;
  }

  const lang =
    localStorage.getItem("careMateLanguage") || "en";

  const recognition = new SpeechRecognition();

  recognition.lang = languageCodes[lang];
  recognition.continuous = false;
  recognition.interimResults = false;

  const resultBox =
    document.getElementById("voiceResult");

  resultBox.textContent = "🎤 Listening...";

  recognition.onresult = function(event) {

    const spokenText =
      event.results[0][0].transcript.toLowerCase();

    resultBox.textContent =
      "You said: " + spokenText;

    processVoiceCommand(spokenText, lang);
  };

  recognition.onerror = function() {
    resultBox.textContent =
      "Sorry, please try speaking again.";
  };

  recognition.onend = function() {
    console.log("Voice recognition ended.");
  };

  recognition.start();
}

function processVoiceCommand(text, lang) {

  const commands = {
    en: {
      show: ["show my medicines", "my medicines",
             "show medicines"],
      history: ["show history", "medicine history"],
      add: ["add medicine", "add a medicine"]
    },

    kn: {
      show: ["ನನ್ನ ಔಷಧಿಗಳನ್ನು ತೋರಿಸಿ", "ಔಷಧಿಗಳನ್ನು ತೋರಿಸಿ"],
      history: ["ಇತಿಹಾಸ ತೋರಿಸಿ"],
      add: ["ಔಷಧಿ ಸೇರಿಸಿ"]
    },

    hi: {
      show: ["मेरी दवाइयाँ दिखाओ", "दवाइयां दिखाओ"],
      history: ["इतिहास दिखाओ"],
      add: ["दवा जोड़ो", "दवाई जोड़ो"]
    },

    te: {
      show: ["నా మందులను చూపించు", "మందులు చూపించు"],
      history: ["చరిత్ర చూపించు"],
      add: ["మందు జోడించు"]
    },

    ta: {
      show: ["என் மருந்துகளைக் காட்டு", "மருந்துகளைக் காட்டு"],
      history: ["வரலாற்றைக் காட்டு"],
      add: ["மருந்தைச் சேர்"]
    }
  };

  const t = translations[lang];
  const c = commands[lang];

  if (c.show.some(command => text.includes(command))) {

    showVoiceResponse(t.reminders);

    document.querySelector(".reminders")
      .scrollIntoView({ behavior: "smooth" });

  } else if (c.history.some(command => text.includes(command))) {

    showVoiceResponse(t.history);

    document.querySelector(".history")
      .scrollIntoView({ behavior: "smooth" });

  } else if (c.add.some(command => text.includes(command))) {

    showVoiceResponse(t.add);

    showAddForm();

  } else {

    showVoiceResponse(
      lang === "kn" ? "ಕ್ಷಮಿಸಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ." :
      lang === "hi" ? "क्षमा करें, फिर से प्रयास करें।" :
      lang === "te" ? "క్షమించండి, మళ్లీ ప్రయత్నించండి." :
      lang === "ta" ? "மன்னிக்கவும், மீண்டும் முயற்சிக்கவும்." :
      "Sorry, I didn't understand. Please try again."
    );

  }
}

function showVoiceResponse(message) {
  document.getElementById("voiceResult").textContent =
    "CareMate: " + message;

  speakText(message);
}