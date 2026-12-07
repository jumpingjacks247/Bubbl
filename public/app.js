const chatForm = document.querySelector("#chatForm");
const messageInput = document.querySelector("#messageInput");
const sendButton = document.querySelector("#sendButton");
const chatLog = document.querySelector("#chatLog");
const starterArea = document.querySelector("#starterArea");
const nextStepCard = document.querySelector("#nextStepCard");
const stepText = document.querySelector("#stepText");
const challengeCount = document.querySelector("#challengeCount");
const completeStepButton = document.querySelector("#completeStepButton");
const helpCard = document.querySelector("#helpCard");
const privacyHint = document.querySelector("#privacyHint");
const privacyAlert = document.querySelector("#privacyAlert");
const privacyMatch = document.querySelector("#privacyMatch");
const dailyGoalList = document.querySelector("#dailyGoalList");
const goalCount = document.querySelector("#goalCount");
const quoteFlight = document.querySelector("#quoteFlight");
const quoteText = document.querySelector("#quoteText");
const quoteNoteLabel = document.querySelector("#quoteNoteLabel");
const quoteNoteClose = document.querySelector("#quoteNoteClose");
const quoteCollectionList = document.querySelector("#quoteCollectionList");
const collectionCount = document.querySelector("#collectionCount");
const topCollectionCount = document.querySelector("#topCollectionCount");
const galleryOpenButton = document.querySelector("#galleryOpenButton");
const galleryModal = document.querySelector("#galleryModal");
const galleryClose = document.querySelector("#galleryClose");
const galleryBackdrop = document.querySelector("#galleryBackdrop");
const voiceStyleButton = document.querySelector("#voiceStyleButton");
const voiceStyleMenu = document.querySelector("#voiceStyleMenu");
const voiceStyleOptions = document.querySelectorAll(".voice-style-option");
const voiceStyleCurrent = document.querySelector("#voiceStyleCurrent");
const socialReminder = document.querySelector("#socialReminder");
const socialReminderClose = document.querySelector("#socialReminderClose");
const socialReminderAction = document.querySelector("#socialReminderAction");
const socialReminderHours = document.querySelector("#socialReminderHours");
const socialReminderHourWord = document.querySelector("#socialReminderHourWord");
const apiBase = typeof window.DEARBUBBL_API_BASE === "string"
  ? window.DEARBUBBL_API_BASE.trim().replace(/\/+$/, "")
  : "";
const isGitHubPages = window.location.hostname.endsWith("github.io");

let lastStepId = null;
let quoteOpenTimer;
let quoteHideTimer;
let socialReminderTimer;
let chatMode = "general";
const voiceStyleLabels = { friendly: "Friendly", casual: "Casual/Chatty", empathetic: "Empathetic", upbeat: "Upbeat" };

function closeSocialReminder() {
  socialReminder.hidden = true;
}

function checkSocialReminder(forceOnOpen = false) {
  const completedCount = DearBubblStorage.getDailyGoals().filter((goal) => goal.completed).length;
  if (completedCount > 0) {
    closeSocialReminder();
    return;
  }

  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const hoursLeft = Math.max(1, Math.ceil((nextMidnight - now) / 3600000));
  const reminderStamp = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}-${now.getHours()}`;
  if (!forceOnOpen && DearBubblStorage.getSocialReminderStamp() === reminderStamp) return;

  socialReminderHours.textContent = hoursLeft;
  socialReminderHourWord.textContent = hoursLeft === 1 ? "hour" : "hours";
  socialReminder.hidden = false;
  DearBubblStorage.setSocialReminderStamp(reminderStamp);
}

function closeVoiceStyleMenu() {
  voiceStyleMenu.hidden = true;
  voiceStyleButton.setAttribute("aria-expanded", "false");
}

function renderVoiceStyle(style = DearBubblStorage.getVoiceStyle()) {
  const safeStyle = voiceStyleLabels[style] ? style : "friendly";
  DearBubblStorage.setVoiceStyle(safeStyle);
  voiceStyleCurrent.textContent = voiceStyleLabels[safeStyle];
  voiceStyleOptions.forEach((option) => {
    option.setAttribute("aria-checked", String(option.dataset.style === safeStyle));
  });
}

function closeQuoteNote() {
  clearTimeout(quoteOpenTimer);
  clearTimeout(quoteHideTimer);
  quoteFlight.classList.remove("is-flying", "is-open", "rarity-common", "rarity-rare", "rarity-super-rare", "rarity-legendary");
  quoteFlight.hidden = true;
}

function showQuote(blindBox) {
  clearTimeout(quoteOpenTimer);
  clearTimeout(quoteHideTimer);
  quoteText.textContent = blindBox.text;
  quoteNoteLabel.textContent = `${blindBox.rarityLabel} sticky note`;
  quoteFlight.hidden = false;
  quoteFlight.classList.remove("is-flying", "is-open", "rarity-common", "rarity-rare", "rarity-super-rare", "rarity-legendary");
  quoteFlight.classList.add(`rarity-${blindBox.rarity}`);
  void quoteFlight.offsetWidth;
  quoteFlight.classList.add("is-flying");
  quoteOpenTimer = setTimeout(() => quoteFlight.classList.add("is-open"), 780);
  quoteHideTimer = setTimeout(closeQuoteNote, 7000);
}

function openGallery() {
  galleryModal.hidden = false;
  document.body.classList.add("gallery-open");
  galleryClose.focus();
}

function closeGallery() {
  galleryModal.hidden = true;
  document.body.classList.remove("gallery-open");
  galleryOpenButton.focus();
}

function renderQuoteCollection() {
  const collection = DearBubblStorage.getQuoteCollection();
  collectionCount.textContent = `${collection.length} / 100 found`;
  topCollectionCount.textContent = `${collection.length} / 100`;
  const rarityGroups = [
    { key: "common", label: "Common", color: "yellow" },
    { key: "rare", label: "Rare", color: "purple" },
    { key: "super-rare", label: "Super Rare", color: "pink" },
    { key: "legendary", label: "Legendary", color: "blue" },
  ];
  quoteCollectionList.innerHTML = rarityGroups.map((group) => {
    const notes = collection.filter((quote) => quote.rarity === group.key);
    return `<section class="collection-group rarity-${group.key}">
      <div class="collection-group-heading"><span>${group.label}</span><small>${notes.length} / 25 · ${group.color}</small></div>
      <div class="collection-group-grid">${notes.length ? notes.map((quote) => `
        <article class="collection-note rarity-${quote.rarity}">
          <span class="collection-rarity">${quote.rarityLabel}</span>
          <p>${quote.text}</p>
        </article>
      `).join("") : '<p class="collection-empty">No notes yet</p>'}</div>
    </section>`;
  }).join("");
}

function renderDailyGoals() {
  const goals = DearBubblStorage.getDailyGoals();
  const completedCount = goals.filter((goal) => goal.completed).length;
  goalCount.textContent = `${completedCount} / ${goals.length} done`;
  dailyGoalList.innerHTML = goals.map((goal) => `
    <label class="daily-goal ${goal.completed ? "is-complete" : ""}">
      <input type="checkbox" data-goal-id="${goal.id}" ${goal.completed ? "checked" : ""} />
      <span class="goal-box" aria-hidden="true">✓</span>
      <span class="goal-label">${goal.label}</span>
      ${goal.completed ? '<span class="goal-thumb" aria-label="Goal complete">👍</span>' : ""}
    </label>
  `).join("");

  dailyGoalList.querySelectorAll("input[data-goal-id]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const completed = checkbox.checked;
      DearBubblStorage.toggleDailyGoal(checkbox.dataset.goalId, completed);
      renderDailyGoals();
      if (completed) {
        const blindBox = DearBubblStorage.drawBlindBoxQuote();
        if (blindBox) {
          showQuote(blindBox);
          renderQuoteCollection();
        }
      }
    });
  });

  if (completedCount > 0) closeSocialReminder();
  else checkSocialReminder();
}

function addMessage(kind, text) {
  const row = document.createElement("div");
  row.className = `message-row ${kind === "user" ? "user-row" : "bubbl-row"}`;
  row.innerHTML = kind === "user"
    ? `<div class="message-bubble user-bubble"><p></p><span class="message-time">just now</span></div>`
    : `<div class="message-avatar"><img src="assets/bubbl-character.png" alt="" /></div><div class="message-bubble bubbl-bubble"><p></p><span class="message-time">just now</span></div>`;
  row.querySelector("p").textContent = text;
  chatLog.appendChild(row);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function showThinking() {
  const row = document.createElement("div");
  row.className = "message-row bubbl-row thinking-row";
  row.id = "thinkingRow";
  row.innerHTML = `<div class="message-avatar"><img src="assets/bubbl-character.png" alt="" /></div><div class="message-bubble bubbl-bubble thinking"><span></span><span></span><span></span><em>Thinking…</em></div>`;
  chatLog.appendChild(row);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function removeThinking() {
  document.querySelector("#thinkingRow")?.remove();
}

function findPrivateDetail(text) {
  return text.match(/(?:\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b|\b\d{1,5}\s+[A-Za-z]+\s+(?:Street|St|Road|Rd|Avenue|Ave|Drive|Dr|Lane|Ln)\b|\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b|\b\d{5}(?:-\d{4})?\b|\b(?:my|our)\s+(?:address|phone|email|school name|password)\b|\b(?:i|we)\s+live(?:\s+(?:at|in|on))?\b)/i);
}

function containsPrivateDetail(text) {
  return Boolean(findPrivateDetail(text));
}

function updatePrivacyReminder() {
  const match = findPrivateDetail(messageInput.value);
  const hasPrivateDetail = Boolean(match);
  privacyHint.textContent = hasPrivateDetail ? "Please remove private details before sending ♡" : "No private details, please ♡";
  privacyHint.classList.toggle("warning", hasPrivateDetail);
  privacyAlert.hidden = !hasPrivateDetail;
  privacyMatch.textContent = hasPrivateDetail ? match[0] : "";
}

function showNextStep() {
  const challenge = DearBubblStorage.getDailyChallenge();
  const completedChallenges = DearBubblStorage.getChallengeCompletionCount();
  lastStepId = challenge.id;
  stepText.textContent = challenge.completed
    ? "You completed today's challenge. That counts as a brave step."
    : challenge.label;
  completeStepButton.textContent = challenge.completed ? "Completed today ✓" : "I’ll try this →";
  completeStepButton.disabled = challenge.completed;
  challengeCount.textContent = `${completedChallenges} challenge${completedChallenges === 1 ? "" : "s"} finished`;
  nextStepCard.hidden = false;
}

document.querySelectorAll(".starter-card").forEach((button) => {
  button.addEventListener("click", () => {
    messageInput.value = `${button.dataset.starter} `;
    chatMode = button.dataset.mode || "general";
    messageInput.focus();
    starterArea.classList.add("chosen");
    privacyHint.textContent = "Add only what feels okay to share ♡";
  });
});

voiceStyleButton.addEventListener("click", () => {
  const willOpen = voiceStyleMenu.hidden;
  voiceStyleMenu.hidden = !willOpen;
  voiceStyleButton.setAttribute("aria-expanded", String(willOpen));
  if (willOpen) voiceStyleMenu.querySelector('[aria-checked="true"]')?.focus();
});

voiceStyleOptions.forEach((option) => {
  option.addEventListener("click", () => {
    DearBubblStorage.setVoiceStyle(option.dataset.style);
    renderVoiceStyle(option.dataset.style);
    closeVoiceStyleMenu();
    voiceStyleButton.focus();
  });
});

document.addEventListener("click", (event) => {
  if (!voiceStyleMenu.hidden && !event.target.closest(".voice-style-wrap")) closeVoiceStyleMenu();
});

socialReminderClose.addEventListener("click", closeSocialReminder);
socialReminderAction.addEventListener("click", () => {
  closeSocialReminder();
  document.querySelector("#dailyGoalsTitle")?.scrollIntoView({ behavior: "smooth", block: "center" });
  dailyGoalList.querySelector("input[data-goal-id]")?.focus();
});

renderDailyGoals();
renderQuoteCollection();
renderVoiceStyle();
showNextStep();
checkSocialReminder(true);
socialReminderTimer = window.setInterval(checkSocialReminder, 60000);
quoteNoteClose.addEventListener("click", closeQuoteNote);
galleryOpenButton.addEventListener("click", openGallery);
galleryClose.addEventListener("click", closeGallery);
galleryBackdrop.addEventListener("click", closeGallery);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !galleryModal.hidden) closeGallery();
  if (event.key === "Escape" && !voiceStyleMenu.hidden) closeVoiceStyleMenu();
});

messageInput.addEventListener("input", () => {
  updatePrivacyReminder();
});

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = messageInput.value.trim();
  if (!message || sendButton.disabled) return;
  if (containsPrivateDetail(message)) {
    updatePrivacyReminder();
    return;
  }

  addMessage("user", message);
  DearBubblStorage.addConversation({ role: "user", text: message, createdAt: new Date().toISOString() });
  const selectedChatMode = chatMode;
  chatMode = "general";
  messageInput.value = "";
  sendButton.disabled = true;
  sendButton.querySelector("span:first-child").textContent = "Thinking…";
  showThinking();

  try {
    if (isGitHubPages && !apiBase) {
      throw new Error("This GitHub Pages copy needs its AI server URL in site-config.js first.");
    }
    const result = await fetch(`${apiBase}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, style: DearBubblStorage.getVoiceStyle(), mode: selectedChatMode }),
    });
    const data = await result.json();
    removeThinking();
    if (!result.ok) {
      const errorMessage = typeof data.error === "string" ? data.error : data.error?.message;
      throw new Error(errorMessage || "Bubbl needs a moment.");
    }
    addMessage("bubbl", data.reply);
    DearBubblStorage.addConversation({ role: "bubbl", text: data.reply, createdAt: new Date().toISOString() });
    if (data.safety) {
      const wasHidden = helpCard.hidden;
      helpCard.hidden = false;
      if (wasHidden) helpCard.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    showNextStep();
  } catch (error) {
    removeThinking();
    addMessage("bubbl", error.message || "I couldn't reach Bubbl right now. Please check the OpenAI key in .env and your internet connection, then try again.");
  } finally {
    sendButton.disabled = false;
    sendButton.querySelector("span:first-child").textContent = "Send to Bubbl";
    messageInput.focus();
  }
});

completeStepButton.addEventListener("click", () => {
  if (!lastStepId) return;
  DearBubblStorage.completeStep(lastStepId);
  showNextStep();
  completeStepButton.textContent = "Saved as a win ✓";
  completeStepButton.disabled = true;
  stepText.textContent = "That counts. Small steps are still brave steps. You can leave whenever you want.";
});
