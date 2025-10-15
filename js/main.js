import { initHomepageMap } from './map-home.js';

// -----------------------------
// 📦 Load Components Dynamically
// -----------------------------
const sections = ['hero', 'categories', 'donors', 'ai-assistant', 'map', 'footer'];
let loadedCount = 0;

sections.forEach(id => {
  fetch(`./components/${id}.html`)
    .then(res => {
      if (!res.ok) throw new Error(`${id}.html not found`);
      return res.text();
    })
    .then(html => {
      const el = document.getElementById(id);
      if (el) {
        el.innerHTML = html;

        // ✅ Ensure any <script> tags inside the loaded HTML actually run
        const temp = document.createElement("div");
        temp.innerHTML = html;
        const scripts = temp.querySelectorAll("script");
        scripts.forEach(script => {
          const newScript = document.createElement("script");
          if (script.src) {
            newScript.src = script.src;
          } else {
            newScript.textContent = script.textContent;
          }
          document.body.appendChild(newScript);
        });
      }

      loadedCount++;
      if (loadedCount === sections.length) {
        initHomepageMap();
        wireSearchBar();
        wireCategories();
        wireAssistant();
      }
    })
    .catch(err => {
      console.error(`Error loading ${id}:`, err);
      const el = document.getElementById(id);
      if (el) {
        el.innerHTML = `<div class="alert alert-danger">Failed to load ${id}</div>`;
      }
      loadedCount++;
      if (loadedCount === sections.length) {
        initHomepageMap();
        wireSearchBar();
        wireCategories();
        wireAssistant();
      }
    });
});

// -----------------------------
// 🔎 Universal Search Function
// -----------------------------
function handleSearch(query) {
  const q = query.toLowerCase();

  // External pages → open in new tab
  if (q.includes("hospital") || q.includes("clinic") || q.includes("medical")) {
    window.open("map-page.html?type=hospital", "_blank");
    return "Redirecting you to Hospital Finder...";
  }

  if (q.includes("pharmacy") || q.includes("chemist") || q.includes("medicine")) {
    window.open("map-page.html?type=pharmacy", "_blank");
    return "Redirecting you to Pharmacy Finder...";
  }

  if (q.includes("donor") || q.includes("blood") || q.includes("blood bank")) {
    window.open("donor.html", "_blank");
    return "Redirecting you to Donor Locator...";
  }

  if (q.includes("police") || q.includes("station") || q.includes("law")) {
    window.open("map-page.html?type=police", "_blank");
    return "Redirecting you to Police Finder...";
  }

  // Homepage sections → scroll in same tab
  if (q.includes("ai") || q.includes("assistant") || q.includes("chat")) {
    document.getElementById("ai-assistant")?.scrollIntoView({ behavior: "smooth" });
    return "Opening AI Assistant section...";
  }

  if (q.includes("category") || q.includes("categories")) {
    document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" });
    return "Showing categories section...";
  }

  if (q.includes("map") || q.includes("location") || q.includes("finder")) {
    document.getElementById("map")?.scrollIntoView({ behavior: "smooth" });
    return "Opening map preview...";
  }

  if (q.includes("footer") || q.includes("contact")) {
    document.getElementById("footer")?.scrollIntoView({ behavior: "smooth" });
    return "Scrolling to footer...";
  }

  if (q.includes("home") || q.includes("index") || q.includes("main page")) {
    window.location.href = "index.html";
    return "Going to homepage...";
  }

  // Fallback
  return `⚠️ No matching feature found for "${query}". Try hospital, pharmacy, donor, police, AI assistant, map, or home.`;
}

// -----------------------------
// 🤖 AI Assistant Logic
// -----------------------------
function handleAssistantQuery(query, callback) {
  const q = query.toLowerCase();

  if (q.includes("hospital") || q.includes("pharmacy") || q.includes("school") || q.includes("police")) {
    callback("Redirecting you to Hospital Finder...");
    window.open("map-page.html", "_blank");
    return;
  }

  if (q.includes("donor") || q.includes("blood")) {
    callback("Redirecting you to Donor Locator...");
    window.open("donor.html", "_blank");
    return;
  }

  const features = ["ai assistant", "voice search", "map preview", "donor board"];
  if (features.some(f => q.includes(f))) {
    callback("Yes! That’s one of our features. Redirecting you to homepage...");
    window.open("index.html", "_blank");
    return;
  }

  askAI(query, callback);
}

// -----------------------------
// ⚠️ Direct OpenRouter API Call
// -----------------------------
function askAI(query, callback) {
  fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer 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"
    },
    body: JSON.stringify({
      model: "openai/gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: query }
      ]
    })
  })
    .then(res => res.json())
    .then(data => {
      const reply = data.choices?.[0]?.message?.content || "🤖 No response from AI.";
      callback(reply);
    })
    .catch(err => {
      console.error("AI error:", err);
      callback("⚠️ Sorry, the AI assistant is unavailable right now.");
    });
}

// -----------------------------
// 📂 Browse Categories
// -----------------------------
function wireCategories() {
  const hospitals = document.getElementById('cat-hospitals');
  const pharmacies = document.getElementById('cat-pharmacies');
  const donors = document.getElementById('cat-donors');
  const police = document.getElementById('cat-police');

  if (hospitals) {
    hospitals.addEventListener('click', (e) => {
      e.preventDefault();
      window.open("map-page.html?type=hospital", "_blank");
    });
  }

  if (pharmacies) {
    pharmacies.addEventListener('click', (e) => {
      e.preventDefault();
      window.open("map-page.html?type=pharmacy", "_blank");
    });
  }

  if (donors) {
    donors.addEventListener('click', (e) => {
      e.preventDefault();
      window.open("donor.html", "_blank");
    });
  }

  if (police) {
    police.addEventListener('click', (e) => {
      e.preventDefault();
      window.open("map-page.html?type=police", "_blank");
    });
  }
}

// -----------------------------
// 🎙️ Wire Search Bar + Voice
// -----------------------------
function wireSearchBar() {
  const searchInput = document.getElementById('searchInput');
  const searchBtn   = document.getElementById('searchBtn');
  const voiceBtn    = document.getElementById('voiceBtn');

  if (!searchInput || !searchBtn || !voiceBtn) {
    console.warn('Search bar elements not found.');
    return;
  }

  function runSearch() {
    const query = searchInput.value.trim();
    if (query) {
      const message = handleSearch(query);
      alert(message);
    }
  }

  searchBtn.addEventListener("click", runSearch);
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") runSearch();
  });

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    voiceBtn.addEventListener('click', () => recognition.start());

    recognition.addEventListener('result', (event) => {
      const transcript = event.results[0][0].transcript;
      searchInput.value = transcript;
      const message = handleSearch(transcript);
      alert(message);
    });
  } else {
    console.warn("Speech Recognition not supported in this browser.");
    voiceBtn.disabled = true;
  }
}
// -----------------------------
// 🧩 Wire AI Assistant Component
// -----------------------------
function wireAssistant() {
  const input = document.getElementById("aiInput");
  const btn   = document.querySelector(".ai-send-btn");
  const chatBox = document.getElementById("aiChat");

  if (!input || !btn || !chatBox) {
    console.warn("AI Assistant elements not found. Ensure IDs exist in ai-assistant.html: aiInput, aiChat, .ai-send-btn.");
    return;
  }

  function addMessage(sender, text) {
    const msg = document.createElement("div");
    msg.className = sender === "user" ? "user-message" : "ai-message";
    msg.textContent = text;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  function sendQuery() {
    const query = input.value.trim();
    if (!query) return;

    addMessage("user", query);
    input.value = "";

    handleAssistantQuery(query, (response) => {
      addMessage("ai", response);
    });
  }

  btn.addEventListener("click", sendQuery);
  input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendQuery();
  });
}
