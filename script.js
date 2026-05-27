let currentDate = '';
let currentEntryId = null;
let currentEntryPhoto = '';

/* =========================
   THEME DATA
========================= */
const themeTitles = {
  'theme-pink': 'My Secret Diary 🩰',
  'theme-lilac': 'My Secret Diary 🔮',
  'theme-winter': 'My Secret Diary ❄',
  'theme-forest': 'My Secret Diary 🎍',
  'theme-autumn': 'My Secret Diary 🍂',
  'theme-sunny': 'My Secret Diary 👑',
  'theme-vintage': 'My Secret Diary 🕰',
  'theme-cherry': 'My Secret Diary 🍒',
};

const quotes = [
  'Write what your heart can’t say out loud.',
  'Some days deserve to be kept forever.',
  'Your feelings are still valid, even on quiet days.',
  'A soft heart still survives hard days.',
  'Not every page has to be perfect to be meaningful.',
  'Tiny moments can become your favorite memories.',
  'Today matters, even if it felt ordinary.',
  'You are allowed to outgrow old versions of yourself.',
  'A diary keeps the little storms and sunsets.',
  'One honest sentence can hold an entire day.',
  'Healing also looks like resting and writing.',
  'Your heart leaves fingerprints on every page.',
];

/* =========================
   INIT
========================= */
window.onload = function () {
  let isLoggedIn = localStorage.getItem('isLoggedIn');
  let savedTheme = localStorage.getItem('theme') || 'theme-pink';

  applyTheme(savedTheme);
  setTodayDate();
  showDate();
  startClock();
  showRandomQuote();
  loadProfileImage();

  if (isLoggedIn === 'true') {
    showDiaryApp();
  }
};

/* =========================
   AUTH
========================= */
function register() {
  let user = document.getElementById('username').value.trim();
  let pass = document.getElementById('password').value.trim();

  if (user === '' || pass === '') {
    alert('Isi username dan password dulu yaa 💗');
    return;
  }

  localStorage.setItem('user', user);
  localStorage.setItem('pass', pass);

  showToast('Register berhasil 🎀');
}

function login() {
  let user = document.getElementById('username').value.trim();
  let pass = document.getElementById('password').value.trim();

  let savedUser = localStorage.getItem('user');
  let savedPass = localStorage.getItem('pass');
  let savedPin = localStorage.getItem('diaryPin');

  if (!savedUser) {
    let daftar = confirm('Kamu belum Sign Up 😭 Mau daftar dulu?');
    if (daftar) register();
    return;
  }

  if (user !== savedUser) {
    alert('Username salah 😣');
    return;
  }

  if (pass !== savedPass) {
    alert('Password salah 😭');
    return;
  }

  if (savedPin) {
    let pinInput = prompt('Masukkan PIN diary kamu 🔐');
    if (pinInput !== savedPin) {
      alert('PIN salah 😭');
      return;
    }
  }

  localStorage.setItem('isLoggedIn', 'true');
  showDiaryApp();
}

function logout() {
  let yakin = confirm('Yakin mau logout? 🥺');
  if (!yakin) return;

  localStorage.setItem('isLoggedIn', 'false');

  const diaryApp = document.getElementById('diaryApp');
  const loginBox = document.getElementById('loginBox');

  diaryApp.style.display = 'none';
  loginBox.style.display = 'block';
  loginBox.style.opacity = '1';

  showRandomQuote();
}

/* =========================
   APP START
========================= */
function showDiaryApp() {
  const loginBox = document.getElementById('loginBox');
  const diaryApp = document.getElementById('diaryApp');

  // fade out login
  loginBox.style.opacity = '0';

  setTimeout(() => {
    loginBox.style.display = 'none';
    diaryApp.style.display = 'grid';

    // fade in diary
    diaryApp.style.opacity = '0';
    setTimeout(() => {
      diaryApp.style.opacity = '1';
    }, 50);

    let savedUser = localStorage.getItem('user');
    document.getElementById('welcomeUser').textContent = `Welcome back, ${savedUser} 💗`;

    if (!document.getElementById('diaryDate').value) {
      setTodayDate();
    }

    currentDate = document.getElementById('diaryDate').value;
    updateSelectedDateTitle();
    renderEntryList();
    renderMoodTracker();
    renderMoodStats();
    loadProfileImage();
    switchPage('diary');
  }, 300);
}

function switchPage(page) {
  const diaryPage = document.getElementById('diaryPage');
  const insightsPage = document.getElementById('insightsPage');
  const accountPage = document.getElementById('accountPage');

  const tabDiary = document.getElementById('tabDiary');
  const tabInsights = document.getElementById('tabInsights');
  const tabAccount = document.getElementById('tabAccount');

  // reset semua
  diaryPage.classList.remove('active-page');
  insightsPage.classList.remove('active-page');
  accountPage.classList.remove('active-page');

  tabDiary.classList.remove('active');
  tabInsights.classList.remove('active');
  tabAccount.classList.remove('active');

  // aktifin sesuai page
  if (page === 'diary') {
    diaryPage.classList.add('active-page');
    tabDiary.classList.add('active');
  } else if (page === 'insights') {
    insightsPage.classList.add('active-page');
    tabInsights.classList.add('active');
    renderMoodTracker();
    renderMoodStats();
  } else if (page === 'account') {
    accountPage.classList.add('active-page');
    tabAccount.classList.add('active');
    updateSaveStatus('Edit your account ⚙️');
  }
}

function setTodayDate() {
  let today = new Date().toISOString().split('T')[0];
  let dateInput = document.getElementById('diaryDate');
  if (dateInput) {
    dateInput.value = today;
    currentDate = today;
  }
}

function goToday() {
  setTodayDate();
  loadEntriesByDate();
}

function changeDay(offset) {
  let dateInput = document.getElementById('diaryDate');
  let date = new Date(dateInput.value);
  date.setDate(date.getDate() + offset);

  let newDate = date.toISOString().split('T')[0];
  dateInput.value = newDate;
  currentDate = newDate;
  loadEntriesByDate();
}

function loadEntriesByDate() {
  currentDate = document.getElementById('diaryDate').value;
  currentEntryId = null;
  currentEntryPhoto = '';
  updateSelectedDateTitle();
  renderEntryList();
  clearEditor(false);
}

function updateSelectedDateTitle() {
  let title = document.getElementById('selectedDateTitle');
  let count = document.getElementById('entryCount');

  let formatted = formatLongDate(currentDate);
  title.textContent = `Diary for ${formatted}`;

  let entries = getEntriesForDate(currentDate);
  count.textContent = `${entries.length} entr${entries.length === 1 ? 'y' : 'ies'}`;
}

/* =========================
   STORAGE
========================= */
function getAllDiaries() {
  let data = localStorage.getItem('allDiaries');
  return data ? JSON.parse(data) : {};
}

function saveAllDiaries(data) {
  localStorage.setItem('allDiaries', JSON.stringify(data));
}

function getEntriesForDate(date) {
  let diaries = getAllDiaries();
  return diaries[date] || [];
}

/* =========================
   ENTRY CRUD
========================= */
function newEntry() {
  currentEntryId = null;
  currentEntryPhoto = '';
  clearEditor(false);
  document.getElementById('editorTitle').textContent = 'New Entry';
  updateSaveStatus('Creating new entry ✨');
  removeActiveCard();

  document.getElementById('entryTitle').focus(); // 👈 ini
}

function saveEntry() {
  let title = document.getElementById('entryTitle').value.trim();
  let mood = document.getElementById('entryMood').value;
  let content = document.getElementById('entryContent').value.trim();

  // 👉 kasih judul default kalau kosong
  if (title === '') {
    title = 'Untitled 💭';
  }

  // 👉 minimal isi diary
  if (content.length < 5) {
    showToast('Tulis dikit lagi yaa 😭');
    return;
  }

  let diaries = getAllDiaries();
  if (!diaries[currentDate]) diaries[currentDate] = [];

  let entries = diaries[currentDate];

  if (currentEntryId) {
    let index = entries.findIndex((entry) => entry.id === currentEntryId);
    if (index !== -1) {
      entries[index].title = title;
      entries[index].mood = mood;
      entries[index].content = content;
      entries[index].photo = currentEntryPhoto || entries[index].photo || '';
      entries[index].editedAt = getCurrentTime();
    }
  } else {
    let newEntryObj = {
      id: Date.now().toString(),
      title,
      mood,
      content,
      photo: currentEntryPhoto || '',
      createdAt: getCurrentTime(),
      editedAt: null,
    };

    entries.unshift(newEntryObj);
    currentEntryId = newEntryObj.id;
  }

  diaries[currentDate] = entries;
  saveAllDiaries(diaries);
  localStorage.removeItem(`draft-${currentDate}`);
  renderEntryList();
  updateSelectedDateTitle();
  updateSaveStatus('Saved just now 💾');
  showToast('Tulis dikit lagi yaa 😭');
  renderMoodTracker();
  renderMoodStats();
}

function editEntry(id) {
  let entries = getEntriesForDate(currentDate);
  let entry = entries.find((item) => item.id === id);
  if (!entry) return;

  currentEntryId = id;
  currentEntryPhoto = entry.photo || '';

  document.getElementById('entryTitle').value = entry.title;
  document.getElementById('entryMood').value = entry.mood;
  document.getElementById('entryContent').value = entry.content;
  document.getElementById('editorTitle').textContent = 'Edit Entry';
  updateSaveStatus('Editing entry ✏️');

  let preview = document.getElementById('entryPhotoPreview');
  if (entry.photo) {
    preview.src = entry.photo;
    preview.style.display = 'block';
  } else {
    preview.style.display = 'none';
  }

  highlightActiveCard(id);
}

function deleteCurrentEntry() {
  if (!currentEntryId) {
    showToast('Pilih entry dulu yaa 😭');
    return;
  }

  let yakin = confirm('Yakin mau hapus entry ini?');
  if (!yakin) return;

  let diaries = getAllDiaries();
  let entries = diaries[currentDate] || [];
  diaries[currentDate] = entries.filter((entry) => entry.id !== currentEntryId);

  saveAllDiaries(diaries);
  currentEntryId = null;
  renderEntryList();
  updateSelectedDateTitle();
  clearEditor(false);
  updateSaveStatus('Entry deleted 🗑️');
  renderMoodTracker();
  renderMoodStats();
}

function clearEditor(showStatus = true) {
  document.getElementById('entryTitle').value = '';
  document.getElementById('entryMood').value = 'happy';
  document.getElementById('entryContent').value = '';
  document.getElementById('entryPhoto').value = '';
  document.getElementById('entryPhotoPreview').style.display = 'none';
  document.getElementById('editorTitle').textContent = 'New Entry';
  currentEntryId = null;
  currentEntryPhoto = '';
  removeActiveCard();

  if (showStatus) {
    updateSaveStatus('Editor cleared 🧹');
  }
}

/* =========================
   AUTO SAVE
========================= */
function autoSaveDraft() {
  let draft = {
    title: document.getElementById('entryTitle').value,
    mood: document.getElementById('entryMood').value,
    content: document.getElementById('entryContent').value,
  };

  localStorage.setItem(`draft-${currentDate}`, JSON.stringify(draft));
  updateSaveStatus('Draft auto-saved ✨');
}

function loadDraftForDate() {
  let draft = localStorage.getItem(`draft-${currentDate}`);
  if (!draft || currentEntryId) return;

  let parsed = JSON.parse(draft);
  document.getElementById('entryTitle').value = parsed.title || '';
  document.getElementById('entryMood').value = parsed.mood || 'happy';
  document.getElementById('entryContent').value = parsed.content || '';
}

/* =========================
   SEARCH + FILTER
========================= */
function renderEntryList() {
  let entryList = document.getElementById('entryList');
  let entries = getEntriesForDate(currentDate);

  let search = document.getElementById('searchInput').value.toLowerCase();
  let filterMood = document.getElementById('moodFilter').value;

  entries = entries.filter((entry) => {
    let matchSearch = entry.title.toLowerCase().includes(search) || entry.content.toLowerCase().includes(search);

    let matchMood = filterMood === 'all' || entry.mood === filterMood;

    return matchSearch && matchMood;
  });

  if (entries.length === 0) {
    entryList.innerHTML = `
      <div class="entry-card mood-love">
        <h4>✨ Belum ada cerita hari ini...
Yuk tulis sesuatu biar hari ini gak kosong 💗</h4>
        <p>Bikin diary pertama kamu untuk tanggal ini yaa.</p>
      </div>
    `;
    loadDraftForDate();
    return;
  }

  entryList.innerHTML = '';

  entries.forEach((entry) => {
    let card = document.createElement('div');
    card.className = `entry-card mood-${entry.mood}`;
    card.setAttribute('data-id', entry.id);

    if (entry.id === currentEntryId) {
      card.classList.add('active');
    }

    let preview = entry.content.length > 70 ? entry.content.substring(0, 70) + '...' : entry.content;

    card.innerHTML = `
      <h4>${escapeHtml(entry.title)}</h4>
      <p>${getMoodLabel(entry.mood)} • ${entry.createdAt}</p>
      <p>${escapeHtml(preview)}</p>
    `;

    card.onclick = () => editEntry(entry.id);
    entryList.appendChild(card);
  });

  loadDraftForDate();
}

function highlightActiveCard(id) {
  removeActiveCard();
  let card = document.querySelector(`[data-id="${id}"]`);
  if (card) card.classList.add('active');
}

function removeActiveCard() {
  document.querySelectorAll('.entry-card').forEach((card) => {
    card.classList.remove('active');
  });
}

/* =========================
   THEME + QUOTES
========================= */
function applyTheme(themeName) {
  document.body.className = themeName;
  localStorage.setItem('theme', themeName);

  let themePicker = document.getElementById('themePicker');
  if (themePicker) themePicker.value = themeName;

  updateThemeTitle(themeName);
}

function changeTheme() {
  let selectedTheme = document.getElementById('themePicker').value;
  applyTheme(selectedTheme);
}

function updateThemeTitle(themeName) {
  let title = themeTitles[themeName] || 'My Secret Diary 🩰';

  let loginTitle = document.getElementById('loginTitle');
  let appTitle = document.getElementById('appTitle');

  if (loginTitle) loginTitle.textContent = title;
  if (appTitle) appTitle.textContent = title;
}

function showRandomQuote() {
  let randomIndex = Math.floor(Math.random() * quotes.length);
  let randomQuote = `“${quotes[randomIndex]}”`;

  let loginQuote = document.getElementById('loginQuote');
  let dailyQuote = document.getElementById('dailyQuote');

  if (loginQuote) loginQuote.textContent = randomQuote;
  if (dailyQuote) dailyQuote.textContent = randomQuote;
}

/* =========================
   PROFILE / ACCOUNT
========================= */

function generateAvatar(username) {
  return `https://api.dicebear.com/7.x/lorelei/svg?seed=${username}`;
}

function loadProfileImage() {
  let savedImage = localStorage.getItem('profileImage');
  let profileImage = document.getElementById('profileImage');
  let preview = document.getElementById('profilePreview');
  let user = localStorage.getItem('user') || 'guest';

  if (profileImage) {
    if (savedImage) {
      profileImage.src = savedImage;

      if (preview) {
        preview.src = savedImage;
        preview.style.display = 'block';
      }
    } else {
      profileImage.src = generateAvatar(user);
    }
  }
}

/* UPLOAD FOTO PROFIL */
function uploadProfileImage(event) {
  let file = event.target.files[0];
  if (!file) return;

  let reader = new FileReader();

  reader.onload = function (e) {
    let imageData = e.target.result;

    localStorage.setItem('profileImage', imageData);

    document.getElementById('profileImage').src = imageData;

    let preview = document.getElementById('profilePreview');
    preview.src = imageData;
    preview.style.display = 'block';

    showToast('Foto profil berhasil diupload 🎀');
  };

  reader.readAsDataURL(file);
}

function removeProfileImage() {
  let yakin = confirm('Hapus foto profil dan kembali ke avatar default? 🥺');

  if (!yakin) return;

  localStorage.removeItem('profileImage');

  let user = localStorage.getItem('user') || 'guest';
  let defaultAvatar = generateAvatar(user);

  // avatar sidebar
  document.getElementById('profileImage').src = defaultAvatar;

  // preview account page
  let preview = document.getElementById('profilePreview');
  preview.src = defaultAvatar;
  preview.style.display = 'block';

  showToast('Foto profil berhasil dihapus 🎀');
}

/* =========================
   ENTRY PHOTO
========================= */
function previewEntryPhoto(event) {
  let file = event.target.files[0];
  if (!file) return;

  let reader = new FileReader();
  reader.onload = function (e) {
    currentEntryPhoto = e.target.result;
    let preview = document.getElementById('entryPhotoPreview');
    preview.src = currentEntryPhoto;
    preview.style.display = 'block';
  };
  reader.readAsDataURL(file);
}

/* =========================
   PIN LOCK
========================= */
function togglePinLock() {
  let currentPin = localStorage.getItem('diaryPin');

  if (currentPin) {
    let remove = confirm('PIN sudah aktif. Mau hapus PIN?');
    if (remove) {
      localStorage.removeItem('diaryPin');
      alert('PIN berhasil dihapus 🔓');
    }
  } else {
    let newPin = prompt('Buat PIN 4 digit untuk diary kamu 🔐');
    if (newPin && newPin.length >= 4) {
      localStorage.setItem('diaryPin', newPin);
      alert('PIN berhasil disimpan 🔐');
    }
  }
}

/* =========================
   EXPORT
========================= */
function exportTxt() {
  let entries = getEntriesForDate(currentDate);
  if (entries.length === 0) {
    alert('Belum ada diary buat diexport 😭');
    return;
  }

  let content = `Diary - ${formatLongDate(currentDate)}\n\n`;

  entries.forEach((entry, i) => {
    content += `#${i + 1}\n`;
    content += `Judul: ${entry.title}\n`;
    content += `Mood: ${getMoodLabel(entry.mood)}\n`;
    content += `Jam: ${entry.createdAt}\n`;
    content += `Isi:\n${entry.content}\n`;
    content += `\n-------------------------\n\n`;
  });

  let blob = new Blob([content], { type: 'text/plain' });
  let link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `Diary-${currentDate}.txt`;
  link.click();
}

function exportPDF() {
  let element = document.querySelector('#diaryPage');

  let opt = {
    margin: 0.2,
    filename: `Diary-${currentDate}.pdf`,
    image: { type: 'jpeg', quality: 0.95 },
    html2canvas: { scale: 1 },
    jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' },
    pagebreak: { mode: ['avoid-all'] }, // 👈 ini penting
  };

  html2pdf().set(opt).from(element).save();
}

/* =========================
   MOOD TRACKER + STATS
========================= */
function renderMoodTracker() {
  let box = document.getElementById('moodTracker');
  if (!box) return;

  let diaries = getAllDiaries();
  box.innerHTML = '';

  let dates = Object.keys(diaries).sort().slice(-28);

  dates.forEach((date) => {
    let entries = diaries[date];
    let mood = entries[0]?.mood || 'happy';

    let day = document.createElement('div');
    day.className = `mood-day mood-${mood}`;
    day.innerHTML = `<span>${date.slice(8)}</span>`;
    day.title = `${date} - ${getMoodLabel(mood)}`;
    box.appendChild(day);
  });
}

function renderMoodStats() {
  let box = document.getElementById('moodStats');
  if (!box) return;

  let diaries = getAllDiaries();
  let allEntries = [];

  Object.values(diaries).forEach((dayEntries) => {
    allEntries.push(...dayEntries);
  });

  let stats = {
    happy: 0,
    sad: 0,
    angry: 0,
    tired: 0,
    love: 0,
  };

  allEntries.forEach((entry) => {
    if (stats[entry.mood] !== undefined) stats[entry.mood]++;
  });

  box.innerHTML = `
    <div class="entry-card mood-happy">😊 Happy: ${stats.happy}</div>
    <div class="entry-card mood-sad">😢 Sad: ${stats.sad}</div>
    <div class="entry-card mood-angry">😠 Angry: ${stats.angry}</div>
    <div class="entry-card mood-tired">😴 Tired: ${stats.tired}</div>
    <div class="entry-card mood-love">💗 Love: ${stats.love}</div>
  `;
}

/* =========================
   MUSIC PLAYER
========================= */
let uploadedMusicURL = '';

function uploadMusic(event) {
  let file = event.target.files[0];
  if (!file) return;

  uploadedMusicURL = URL.createObjectURL(file);

  let audio = document.getElementById('audioPlayer');
  let title = document.getElementById('musicTitle');

  audio.src = uploadedMusicURL;
  title.textContent = `Now playing: ${file.name}`;
}

function playUploadedMusic() {
  let audio = document.getElementById('audioPlayer');

  if (!audio.src) {
    alert('Upload lagu dulu yaa 🎵');
    return;
  }

  audio.play();
}

function stopMusic() {
  let audio = document.getElementById('audioPlayer');
  audio.pause();
  audio.currentTime = 0;
}

/* =========================
   HELPERS
========================= */
function updateSaveStatus(text) {
  let el = document.getElementById('saveStatus');
  el.textContent = text;

  el.style.transform = 'scale(1.1)';
  setTimeout(() => {
    el.style.transform = 'scale(1)';
  }, 150);
}

function togglePassword() {
  let passInput = document.getElementById('password');
  let eye = document.getElementById('eye');

  if (passInput.type === 'password') {
    passInput.type = 'text';
    eye.textContent = '🙉';
  } else {
    passInput.type = 'password';
    eye.textContent = '🙈';
  }
}

function showDate() {
  let dateText = document.getElementById('dateText');
  if (!dateText) return;

  let today = new Date();
  let options = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };

  dateText.textContent = today.toLocaleDateString('id-ID', options);
}

function startClock() {
  setInterval(() => {
    let now = new Date();
    let jam = now.toLocaleTimeString('id-ID');
    let clock = document.getElementById('liveClock');
    if (clock) {
      clock.textContent = `🕒 ${jam}`;
    }
  }, 1000);
}

function getCurrentTime() {
  let now = new Date();
  return now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatLongDate(dateString) {
  let date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function getMoodLabel(mood) {
  switch (mood) {
    case 'happy':
      return '😊 Happy';
    case 'sad':
      return '😢 Sad';
    case 'angry':
      return '😠 Angry';
    case 'tired':
      return '😴 Tired';
    case 'love':
      return '💗 Love';
    default:
      return '✨ Mood';
  }
}

function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');
}

function showToast(message) {
  let toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

/* =========================
   TEMPLATE DIARY
========================= */
function generateDiaryHTML(entry) {
  return `
    <div style="
      font-family: 'Segoe UI', sans-serif;
      padding: 40px;
      max-width: 700px;
      margin: auto;
      background: #fff0f5;
      border-radius: 20px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    ">
      <h1 style="text-align:center; color:#ff6b9a;">
        ${formatLongDate(currentDate)}
      </h1>

      <h2 style="margin-top:20px;">
        ${entry.title}
      </h2>

      <p style="color:#888;">
        Mood: ${getMoodLabel(entry.mood)} • ${entry.createdAt}
      </p>

      <hr style="margin:20px 0;">

      <p style="line-height:1.8; font-size:16px;">
        ${entry.content.replace(/\n/g, '<br>')}
      </p>

      ${entry.photo ? `<img src="${entry.photo}" style="margin-top:20px; width:100%; border-radius:15px;">` : ''}

      <p style="text-align:right; margin-top:30px; color:#aaa;">
        💌 Written by you
      </p>
    </div>
  `;
}
