document.addEventListener("DOMContentLoaded", () => {
  let releaseNotes = [];
  const searchInput = document.getElementById("search-input");
  const refreshBtn = document.getElementById("btn-refresh");
  const timelineEl = document.getElementById("timeline");
  const loadingEl = document.getElementById("loading-state");
  const errorEl = document.getElementById("error-state");
  const errorText = document.getElementById("error-text");

  // Tweet Modal elements
  const tweetModal = document.getElementById("tweet-modal");
  const tweetTextarea = document.getElementById("tweet-textarea");
  const charCounter = document.getElementById("char-counter");
  const sendTweetBtn = document.getElementById("btn-send-tweet");
  const closeModalBtn = document.getElementById("btn-close-modal");

  // Fetch release notes
  async function fetchNotes(isRefresh = false) {
    if (isRefresh) {
      refreshBtn.classList.add("loading");
      refreshBtn.disabled = true;
    } else {
      loadingEl.style.display = "block";
      timelineEl.style.display = "none";
      errorEl.style.display = "none";
    }

    try {
      const response = await fetch("/api/release-notes");
      const data = await response.json();

      if (data.success && Array.isArray(data.notes)) {
        releaseNotes = data.notes;
        renderNotes(releaseNotes);
        errorEl.style.display = "none";
        timelineEl.style.display = "flex";
      } else {
        showError(data.error || "Failed to load release notes.");
      }
    } catch (err) {
      showError("A network error occurred. Please check if the backend is running.");
    } finally {
      loadingEl.style.display = "none";
      if (isRefresh) {
        refreshBtn.classList.remove("loading");
        refreshBtn.disabled = false;
      }
    }
  }

  function showError(msg) {
    errorText.textContent = msg;
    errorEl.style.display = "block";
    timelineEl.style.display = "none";
    loadingEl.style.display = "none";
  }

  // Format type colors or labels
  function formatContentHtml(html) {
    // Wrap release note categories nicely with classes
    let formatted = html;
    formatted = formatted.replace(/<h3>Feature<\/h3>/gi, '<h3 class="feature">Feature</h3>');
    formatted = formatted.replace(/<h4>Feature<\/h4>/gi, '<h4 class="feature">Feature</h4>');
    return formatted;
  }

  // Render notes
  function renderNotes(notes) {
    timelineEl.innerHTML = "";

    if (notes.length === 0) {
      timelineEl.innerHTML = `
        <div class="empty-state">
          <p>No release notes match your search criteria.</p>
        </div>
      `;
      return;
    }

    notes.forEach((note, index) => {
      const card = document.createElement("div");
      card.className = "card";
      
      const formattedHtml = formatContentHtml(note.html);

      card.innerHTML = `
        <div class="card-header">
          <div class="card-date">
            <svg class="svg-icon" viewBox="0 0 24 24">
              <path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z"/>
            </svg>
            <span>${note.date}</span>
          </div>
          <div class="card-actions">
            <button class="btn-tweet" data-index="${index}">
              <svg class="svg-icon" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
              Tweet
            </button>
            <a href="${note.url}" target="_blank" class="btn-link">
              <svg class="svg-icon" viewBox="0 0 24 24">
                <path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/>
              </svg>
              Source
            </a>
          </div>
        </div>
        <div class="card-body">
          ${formattedHtml}
        </div>
      `;

      timelineEl.appendChild(card);
    });

    // Add event listeners for tweet buttons
    document.querySelectorAll(".btn-tweet").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const index = e.currentTarget.getAttribute("data-index");
        openTweetModal(notes[index]);
      });
    });
  }

  // Filter notes on search
  searchInput.addEventListener("input", (e) => {
    const query = e.target.value.toLowerCase().strip ? e.target.value.toLowerCase().trim() : e.target.value.toLowerCase();
    const filtered = releaseNotes.filter(note => {
      return note.date.toLowerCase().includes(query) || 
             note.text.toLowerCase().includes(query) ||
             note.html.toLowerCase().includes(query);
    });
    renderNotes(filtered);
  });

  // Refresh button event
  refreshBtn.addEventListener("click", () => fetchNotes(true));

  // Modal functionalities
  function openTweetModal(note) {
    // Build a neat tweet text
    const dateStr = note.date;
    
    // Attempt to parse some key updates from the text
    let cleanText = note.text;
    
    // Shorten if it's too long
    const prefix = `BigQuery Update (${dateStr}): `;
    const suffix = ` #BigQuery #GCP\n${note.url}`;
    
    // Max characters for description is 280 - prefix.length - suffix.length
    const maxDescLength = 280 - prefix.length - suffix.length - 2;
    if (cleanText.length > maxDescLength) {
      cleanText = cleanText.substring(0, maxDescLength - 3) + "...";
    }
    
    tweetTextarea.value = `${prefix}${cleanText}${suffix}`;
    updateCharCount();
    
    tweetModal.classList.add("active");
  }

  function closeTweetModal() {
    tweetModal.classList.remove("active");
  }

  function updateCharCount() {
    const len = tweetTextarea.value.length;
    charCounter.textContent = `${len} / 280`;

    if (len > 280) {
      charCounter.className = "char-counter danger";
      sendTweetBtn.disabled = true;
    } else if (len > 250) {
      charCounter.className = "char-counter warning";
      sendTweetBtn.disabled = false;
    } else {
      charCounter.className = "char-counter";
      sendTweetBtn.disabled = false;
    }
  }

  tweetTextarea.addEventListener("input", updateCharCount);
  closeModalBtn.addEventListener("click", closeTweetModal);
  
  // Close modal when clicking overlay
  tweetModal.addEventListener("click", (e) => {
    if (e.target === tweetModal) {
      closeTweetModal();
    }
  });

  // Open Twitter Web Intent
  sendTweetBtn.addEventListener("click", () => {
    const text = encodeURIComponent(tweetTextarea.value);
    const url = `https://twitter.com/intent/tweet?text=${text}`;
    window.open(url, "_blank");
    closeTweetModal();
  });

  // Initial fetch
  fetchNotes();
});
