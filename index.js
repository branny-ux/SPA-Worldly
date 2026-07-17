const form = document.getElementById('search-form');
const input = document.getElementById('word-input');
const resultContainer = document.getElementById('result-container');

const historyList = document.getElementById('history-list');
const favoriteList = document.getElementById('favorite-list');

// Theme Toggle
const themeToggle = document.getElementById('theme-toggle');

let history = JSON.parse(localStorage.getItem('wordHistory')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

/* ==========================
   Theme Toggle
========================== */

const savedTheme = localStorage.getItem('theme');

if (savedTheme === 'dark') {
  document.body.classList.add('dark-theme');
  if (themeToggle) {
    themeToggle.textContent = '☀️ Light Mode';
  }
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');

    if (document.body.classList.contains('dark-theme')) {
      localStorage.setItem('theme', 'dark');
      themeToggle.textContent = '☀️ Light Mode';
    } else {
      localStorage.setItem('theme', 'light');
      themeToggle.textContent = '🌙 Dark Mode';
    }
  });
}

/* ==========================
   History
========================== */

function renderHistory() {
  historyList.innerHTML = '';

  history.forEach(word => {
    const li = document.createElement('li');
    li.textContent = word;
    historyList.appendChild(li);
  });
}

/* ==========================
   Favorites
========================== */

function renderFavorites() {
  favoriteList.innerHTML = '';

  favorites.forEach(word => {
    const li = document.createElement('li');

    li.innerHTML = `
      ${word}
      <button class="remove-btn" onclick="removeFavorite('${word}')">
        Remove
      </button>
    `;

    favoriteList.appendChild(li);
  });
}

function addFavorite(word) {
  if (!favorites.includes(word)) {
    favorites.push(word);

    localStorage.setItem(
      'favorites',
      JSON.stringify(favorites)
    );

    renderFavorites();
  }
}

function removeFavorite(word) {
  favorites = favorites.filter(item => item !== word);

  localStorage.setItem(
    'favorites',
    JSON.stringify(favorites)
  );

  renderFavorites();
}

window.removeFavorite = removeFavorite;

renderHistory();
renderFavorites();

/* ==========================
   Search Dictionary
========================== */

form.addEventListener('submit', async (e) => {

  e.preventDefault();

  const word = input.value.trim();

  if (!word) return;

  resultContainer.innerHTML = "<p>Loading...</p>";

  try {

    const res = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
    );

    const data = await res.json();
    const wordData = data[0];

    let audio = "";

    if (wordData.phonetics) {
      const audioFile = wordData.phonetics.find(item => item.audio);

      if (audioFile) {
        audio = audioFile.audio;
      }
    }

    resultContainer.innerHTML = `
      <h2>${wordData.word}</h2>

      <p><b>Pronunciation:</b>
      ${wordData.phonetic || "Not available"}</p>

      <p><b>Part of Speech:</b>
      ${wordData.meanings[0].partOfSpeech}</p>

      <p><b>Definition:</b>
      ${wordData.meanings[0].definitions[0].definition}</p>

      <p><b>Example:</b>
      ${wordData.meanings[0].definitions[0].example || "No example available"}</p>

      <button
        class="action-btn"
        onclick="addFavorite('${wordData.word}')">
        ⭐ Add Favorite
      </button>

      ${
        audio
          ? `
      <button
        class="action-btn audio-btn"
        onclick="playAudio('${audio}')">
        🔊 Audio
      </button>
      `
          : ""
      }
    `;

    if (!history.includes(word)) {
      history.unshift(word);
      history = history.slice(0, 5);

      localStorage.setItem(
        'wordHistory',
        JSON.stringify(history)
      );

      renderHistory();
    }

  } catch (error) {

    resultContainer.innerHTML =
      '<p style="color:red;">Word not found</p>';

  }

  input.value = '';

});

/* ==========================
   Audio
========================== */

function playAudio(url) {
  const audio = new Audio(url);
  audio.play();
}

window.addFavorite = addFavorite;
window.playAudio = playAudio;