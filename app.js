const CSV_FILE = "Pendataan_Buku_Urut (1).csv";

const titleInput = document.getElementById("titleInput");
const searchBtn = document.getElementById("searchBtn");
const resultList = document.getElementById("resultList");
const resultMeta = document.getElementById("resultMeta");
const guideCard = document.getElementById("guideCard");
const selectedBook = document.getElementById("selectedBook");
const guideMeta = document.getElementById("guideMeta");
const guideSteps = document.getElementById("guideSteps");

let books = [];

const ddcThemes = [
  {
    start: 0,
    end: 99,
    code: "000",
    title: "Karya Umum",
    summary: "Ilmu pengetahuan umum, perpustakaan, ensiklopedi, terbitan berseri, dan bidang umum lain."
  },
  {
    start: 100,
    end: 199,
    code: "100",
    title: "Filsafat & Psikologi",
    summary: "Filsafat, logika, etika, dan psikologi dasar."
  },
  {
    start: 200,
    end: 299,
    code: "200",
    title: "Agama",
    summary: "Agama-agama, ajaran, tokoh, dan literatur keagamaan."
  },
  {
    start: 300,
    end: 399,
    code: "300",
    title: "Ilmu Sosial",
    summary: "Sosiologi, pendidikan, politik, ekonomi, hukum, dan layanan sosial."
  },
  {
    start: 400,
    end: 499,
    code: "400",
    title: "Bahasa",
    summary: "Bahasa, tata bahasa, kamus, dan linguistik."
  },
  {
    start: 500,
    end: 599,
    code: "500",
    title: "Ilmu Pengetahuan Alam",
    summary: "Matematika, astronomi, fisika, kimia, biologi, dan ilmu alam lain."
  },
  {
    start: 600,
    end: 699,
    code: "600",
    title: "Teknologi",
    summary: "Teknologi terapan, kedokteran, pertanian, rekayasa, dan kerajinan."
  },
  {
    start: 700,
    end: 799,
    code: "700",
    title: "Seni & Rekreasi",
    summary: "Seni rupa, musik, olahraga, permainan, dan hiburan."
  },
  {
    start: 800,
    end: 899,
    code: "800",
    title: "Kesusastraan",
    summary: "Puisi, drama, fiksi, esai, pidato, dan sastra berbagai bahasa."
  },
  {
    start: 900,
    end: 999,
    code: "900",
    title: "Geografi & Sejarah",
    summary: "Geografi, sejarah umum, biografi, dan sejarah berbagai wilayah dunia."
  }
];

function getDdcTheme(ddc) {
  if (Number.isNaN(ddc)) {
    return {
      code: "-",
        title: "Tidak terbaca",
        summary: "Nomor buku pada data sumber tidak dapat dikenali."
    };
  }

  return ddcThemes.find((theme) => ddc >= theme.start && ddc <= theme.end) || {
    code: "-",
      title: "Tidak ditemukan",
      summary: "Tidak ada kelompok yang cocok untuk nomor tersebut."
  };
}

function getShelfPlan(ddc) {
  if (Number.isNaN(ddc)) {
    return {
      cabinet: "Tidak terbaca",
      row: "Tidak terbaca",
      zone: "Tidak terbaca",
      slotId: null,
      hint: "Nomor buku tidak dapat dipetakan ke rak."
    };
  }

  const hundred = Math.floor(ddc / 100) * 100;
  const segment = Math.floor(ddc / 100) * 100;

  if (hundred <= 200) {
    return {
      cabinet: "Lemari 1",
      row: "Baris atas",
      zone: `${String(segment).padStart(3, "0")}-${String(segment + 99).padStart(3, "0")}`,
      slotId: `cab1-top-${String(segment).padStart(3, "0")}`,
      hint: `Mulai dari sisi kiri rak 1, lalu bergerak ke kanan ke bagian ${String(segment).padStart(3, "0")}-${String(segment + 99).padStart(3, "0")}.`
    };
  }

  if (hundred === 300) {
    return {
      cabinet: "Lemari 1",
      row: "Baris kedua",
      zone: "300-399",
      slotId: "cab1-mid-300",
      hint: "Cari di baris kedua rak 1."
    };
  }

  if (hundred === 400) {
    return {
      cabinet: "Lemari 1",
      row: "Baris ketiga",
      zone: "400-499",
      slotId: "cab1-low-400",
      hint: "Lanjutkan ke baris ketiga rak 1."
    };
  }

  if (hundred === 500) {
    return {
      cabinet: "Lemari 2",
      row: "Baris atas",
      zone: "500-599",
      slotId: "cab2-top-500",
      hint: "Pindah ke rak 2, bagian atas."
    };
  }

  if (hundred === 600) {
    return {
      cabinet: "Lemari 2",
      row: "Baris kedua atau ketiga",
      zone: "600-699",
      slotId: "cab2-mid-600",
      hint: "Cari di bagian tengah rak 2."
    };
  }

  if (hundred === 700) {
    return {
      cabinet: "Lemari 2",
      row: "Baris keempat",
      zone: "700-799",
      slotId: "cab2-low-700",
      hint: "Cari di baris paling bawah rak 2."
    };
  }

  if (hundred === 800) {
    return {
      cabinet: "Lemari 3",
      row: "Baris 1-4",
      zone: "800-899",
      slotId: "cab3-main-800",
      hint: "Cari di rak 3 bagian utama."
    };
  }

  if (hundred === 900) {
    return {
      cabinet: "Lemari 3",
      row: "Pojok kanan bawah",
      zone: "900-999",
      slotId: "cab3-corner-900",
      hint: "Cari di pojok kanan bawah rak 3."
    };
  }

  return {
    cabinet: "Tidak terbaca",
    row: "Tidak terbaca",
    zone: "Tidak terbaca",
    slotId: null,
    hint: "Nomor tidak bisa dipetakan ke susunan lemari yang tersedia."
  };
}

function highlightShelfSlot(slotId) {
  const shelfSlots = document.querySelectorAll(".shelf-slot");
  const shelfCabinets = document.querySelectorAll(".shelf-cabinet");

  shelfSlots.forEach((slot) => {
    slot.classList.remove("shelf-slot--active");
    slot.removeAttribute("data-state");
  });

  shelfCabinets.forEach((cabinet) => {
    cabinet.classList.remove("shelf-cabinet--active");
  });

  if (!slotId) {
    return;
  }

  const activeSlot = document.querySelector(`[data-slot="${slotId}"]`);

  if (!activeSlot) {
    return;
  }

  activeSlot.classList.add("shelf-slot--active");
  activeSlot.setAttribute("data-state", "active");

  const cabinetKey = slotId.split("-")[0];
  const activeCabinet = document.querySelector(`[data-cabinet="${cabinetKey}"]`);

  if (activeCabinet) {
    activeCabinet.classList.add("shelf-cabinet--active");
  }

  activeSlot.scrollIntoView({ behavior: "smooth", block: "center", inline: "center" });
}

function parseLine(line) {
  const cols = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];

    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (ch === ";" && !inQuotes) {
      cols.push(current.trim());
      current = "";
    } else {
      current += ch;
    }
  }

  cols.push(current.trim());
  return cols;
}

function normalizeTitle(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text) {
  return normalizeTitle(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function levenshtein(a, b) {
  const left = normalizeTitle(a);
  const right = normalizeTitle(b);

  if (!left.length) {
    return right.length;
  }

  if (!right.length) {
    return left.length;
  }

  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  const current = new Array(right.length + 1).fill(0);

  for (let i = 1; i <= left.length; i += 1) {
    current[0] = i;

    for (let j = 1; j <= right.length; j += 1) {
      const cost = left[i - 1] === right[j - 1] ? 0 : 1;
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + cost
      );
    }

    for (let j = 0; j <= right.length; j += 1) {
      previous[j] = current[j];
    }
  }

  return current[right.length];
}

function parseDdcNumber(raw) {
  const cleaned = (raw || "").replace(",", ".").trim();
  const match = cleaned.match(/\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : NaN;
}

function getHundredsRange(ddc) {
  if (Number.isNaN(ddc)) {
    return "Tidak terbaca";
  }

  const low = Math.floor(ddc / 100) * 100;
  const high = low + 99;
  return `${String(low).padStart(3, "0")}-${String(high).padStart(3, "0")}`;
}

function loadCsvToBooks(rawCsv) {
  const lines = rawCsv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length) {
    return [];
  }

  const header = parseLine(lines[0]);
  const idxDdc = header.findIndex((h) => h.toLowerCase().includes("nomor inventaris"));
  const idxTitle = header.findIndex((h) => h.toLowerCase().includes("judul buku"));
  const idxAuthor = header.findIndex((h) => h.toLowerCase().includes("pengarang"));

  return lines.slice(1).map((line, index) => {
    const cols = parseLine(line);
    const ddcText = cols[idxDdc] || "-";
    const title = cols[idxTitle] || "(Tanpa judul)";
    const author = cols[idxAuthor] || "Pengarang tidak tercantum";
    const ddcNumber = parseDdcNumber(ddcText);
    const titleNormalized = normalizeTitle(title);
    const authorNormalized = normalizeTitle(author);

    return {
      id: index + 1,
      ddcText,
      ddcNumber,
      hundredRange: getHundredsRange(ddcNumber),
      title,
      titleNormalized,
      author,
      authorNormalized,
      searchBlob: `${titleNormalized} ${authorNormalized}`.trim()
    };
  });
}

function scoreBook(book, query) {
  if (!query) {
    return 0;
  }

  if (book.titleNormalized === query) {
    return 120;
  }

  let score = 0;

  if (book.titleNormalized.startsWith(query)) {
    score += 70;
  }

  if (book.titleNormalized.includes(query)) {
    score += 55;
  }

  if (book.searchBlob.includes(query)) {
    score += 15;
  }

  const queryTokens = tokenize(query);
  const titleTokens = tokenize(book.titleNormalized);
  const authorTokens = tokenize(book.authorNormalized);

  queryTokens.forEach((token) => {
    if (titleTokens.some((item) => item.startsWith(token) || token.startsWith(item))) {
      score += 8;
    }

    if (authorTokens.some((item) => item.startsWith(token) || token.startsWith(item))) {
      score += 4;
    }
  });

  const distance = levenshtein(book.titleNormalized.slice(0, Math.max(query.length, 8)), query);
  score += Math.max(0, 30 - distance * 3);

  return score;
}

function renderResults(list, query) {
  resultList.innerHTML = "";

  if (!query) {
    resultMeta.textContent = `Silakan ketik judul buku. Total data: ${books.length} judul.`;
    return;
  }

  if (!list.length) {
    resultMeta.textContent = "Judul tidak ditemukan. Coba kata kunci lain.";
    return;
  }

  resultMeta.textContent = `Ditemukan ${list.length} hasil yang paling mendekati.`;

  list.forEach((book) => {
    const li = document.createElement("li");
    li.className = "result-item";
    li.innerHTML = `
      <strong>${book.title}</strong>
      <small>No. buku: ${book.ddcText} | Pengarang: ${book.author}</small>
    `;

    li.addEventListener("click", () => renderGuide(book));
    resultList.appendChild(li);
  });
}

function renderGuide(book) {
  guideCard.hidden = false;
  const theme = getDdcTheme(book.ddcNumber);
  const shelf = getShelfPlan(book.ddcNumber);

  selectedBook.innerHTML = `
    <strong>${book.title}</strong>
    <div>Nomor buku: ${book.ddcText}</div>
    <div>Pengarang: ${book.author}</div>
  `;

  guideMeta.innerHTML = `
    <div class="meta-chip"><span>Lemari</span><strong>${shelf.cabinet}</strong></div>
    <div class="meta-chip"><span>Baris</span><strong>${shelf.row}</strong></div>
    <div class="meta-chip"><span>Zona</span><strong>${shelf.zone}</strong></div>
    <div class="meta-chip"><span>Kelompok</span><strong>${theme.code} ${theme.title}</strong></div>
    <div class="meta-note">${theme.summary}</div>
  `;

  const steps = [
    `Catat nomor buku ini: ${book.ddcText}.`,
    `Buku ini ada di kelompok ${theme.code} ${theme.title}, jadi cari di ${shelf.cabinet} bagian ${shelf.row}.`,
    shelf.hint,
    `Lihat nomor dari kecil ke besar sampai cocok dengan buku yang dicari.`,
    "Cek judul dan pengarang supaya tidak salah ambil."
  ];

  guideSteps.innerHTML = "";
  steps.forEach((step) => {
    const li = document.createElement("li");
    li.textContent = step;
    guideSteps.appendChild(li);
  });

  guideCard.scrollIntoView({ behavior: "smooth", block: "start" });
  highlightShelfSlot(shelf.slotId);
}

function runSearch() {
  const query = normalizeTitle(titleInput.value);

  const matched = books
    .map((book) => ({ book, score: scoreBook(book, query) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.book)
    .slice(0, 12);

  renderResults(matched, query);
}

async function init() {
  try {
    const response = await fetch(CSV_FILE);
    if (!response.ok) {
      throw new Error(`Gagal memuat CSV: ${response.status}`);
    }

    const rawCsv = await response.text();
    books = loadCsvToBooks(rawCsv);
    resultMeta.textContent = `Data siap digunakan (${books.length} judul).`;
  } catch (error) {
    resultMeta.textContent =
      "Data gagal dimuat. Pastikan file CSV berada di folder yang sama dengan website.";
    console.error(error);
  }
}

searchBtn.addEventListener("click", runSearch);
titleInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    runSearch();
  }
});

titleInput.addEventListener("input", () => {
  if (!titleInput.value.trim()) {
    renderResults([], "");
    guideCard.hidden = true;
    guideMeta.innerHTML = "";
    highlightShelfSlot(null);
    return;
  }

  runSearch();
});

init();
