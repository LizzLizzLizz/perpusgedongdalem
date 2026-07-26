const CSV_FILE = "Pendataan_Buku_Urut (1).csv";

const catalogInput = document.getElementById("catalogInput");
const catalogClearBtn = document.getElementById("catalogClearBtn");
const catalogSummary = document.getElementById("catalogSummary");
const classList = document.getElementById("classList");

let books = [];

const ddcThemes = [
  { start: 0, end: 99, code: "000", title: "Karya Umum" },
  { start: 100, end: 199, code: "100", title: "Filsafat & Psikologi" },
  { start: 200, end: 299, code: "200", title: "Agama" },
  { start: 300, end: 399, code: "300", title: "Ilmu Sosial" },
  { start: 400, end: 499, code: "400", title: "Bahasa" },
  { start: 500, end: 599, code: "500", title: "Ilmu Pengetahuan Alam" },
  { start: 600, end: 699, code: "600", title: "Teknologi" },
  { start: 700, end: 799, code: "700", title: "Seni & Rekreasi" },
  { start: 800, end: 899, code: "800", title: "Kesusastraan" },
  { start: 900, end: 999, code: "900", title: "Geografi & Sejarah" }
];

function parseLine(line) {
  const cols = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === ";" && !inQuotes) {
      cols.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  cols.push(current.trim());
  return cols;
}

function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseDdcNumber(raw) {
  const cleaned = String(raw || "").replace(",", ".").trim();
  const match = cleaned.match(/\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : NaN;
}

function getTheme(ddcNumber) {
  if (Number.isNaN(ddcNumber)) {
    return { code: "-", title: "Tidak terbaca" };
  }

  return ddcThemes.find((theme) => ddcNumber >= theme.start && ddcNumber <= theme.end) || {
    code: "-",
    title: "Tidak ditemukan"
  };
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
  const idxDdc = header.findIndex((headerCell) => headerCell.toLowerCase().includes("nomor inventaris"));
  const idxTitle = header.findIndex((headerCell) => headerCell.toLowerCase().includes("judul buku"));
  const idxAuthor = header.findIndex((headerCell) => headerCell.toLowerCase().includes("pengarang"));
  const idxPublisher = header.findIndex((headerCell) => headerCell.toLowerCase().includes("penerbit"));
  const idxYear = header.findIndex((headerCell) => headerCell.toLowerCase().includes("tahun terbit"));
  const idxCopy = header.findIndex((headerCell) => headerCell.toLowerCase().includes("jumlah eksemplar"));
  const idxSource = header.findIndex((headerCell) => headerCell.toLowerCase().includes("sumber"));

  return lines.slice(1).map((line, index) => {
    const cols = parseLine(line);
    const ddcText = cols[idxDdc] || "-";
    const title = cols[idxTitle] || "(Tanpa judul)";
    const author = cols[idxAuthor] || "-";
    const ddcNumber = parseDdcNumber(ddcText);
    const theme = getTheme(ddcNumber);

    return {
      id: index + 1,
      ddcText,
      ddcNumber,
      themeCode: theme.code,
      themeTitle: theme.title,
      title,
      author,
      publisher: cols[idxPublisher] || "-",
      year: cols[idxYear] || "-",
      copies: cols[idxCopy] || "-",
      source: cols[idxSource] || "-",
      searchable: normalizeText([title, author, ddcText, theme.code, theme.title].join(" "))
    };
  });
}

function getThemeSummary(themeCode) {
  const summaries = {
    "000": "Ilmu pengetahuan umum, perpustakaan, ensiklopedi, terbitan berseri, dan bidang umum lain.",
    "100": "Filsafat, logika, etika, dan psikologi dasar.",
    "200": "Agama-agama, ajaran, tokoh, dan literatur keagamaan.",
    "300": "Sosiologi, pendidikan, politik, ekonomi, hukum, dan layanan sosial.",
    "400": "Bahasa, tata bahasa, kamus, dan linguistik.",
    "500": "Matematika, astronomi, fisika, kimia, biologi, dan ilmu alam lain.",
    "600": "Teknologi terapan, kedokteran, pertanian, rekayasa, dan kerajinan.",
    "700": "Seni rupa, musik, olahraga, permainan, dan hiburan.",
    "800": "Puisi, drama, fiksi, esai, pidato, dan sastra berbagai bahasa.",
    "900": "Geografi, sejarah umum, biografi, dan sejarah berbagai wilayah dunia."
  };

  return summaries[themeCode] || "Kelompok ini belum punya ringkasan.";
}

function filterBooks(query) {
  const normalized = normalizeText(query);

  if (!normalized) {
    return books;
  }

  return books.filter((book) => book.searchable.includes(normalized));
}

function groupBooks(list) {
  const groups = new Map();

  ddcThemes.forEach((theme) => {
    groups.set(theme.code, []);
  });

  list.forEach((book) => {
    if (!groups.has(book.themeCode)) {
      groups.set(book.themeCode, []);
    }

    groups.get(book.themeCode).push(book);
  });

  groups.forEach((groupBooksList) => {
    groupBooksList.sort((left, right) => {
      const leftDdc = Number.isNaN(left.ddcNumber) ? Number.MAX_SAFE_INTEGER : left.ddcNumber;
      const rightDdc = Number.isNaN(right.ddcNumber) ? Number.MAX_SAFE_INTEGER : right.ddcNumber;

      if (leftDdc !== rightDdc) {
        return leftDdc - rightDdc;
      }

      return left.title.localeCompare(right.title, "id");
    });
  });

  return groups;
}

function renderCatalog(list) {
  classList.innerHTML = "";

  const groups = groupBooks(list);
  const visibleGroups = ddcThemes.map((theme) => ({
    ...theme,
    books: groups.get(theme.code) || []
  })).filter((group) => group.books.length > 0);

  catalogSummary.textContent = `Ada ${list.length} buku dalam ${visibleGroups.length} kelompok.`;

  if (!visibleGroups.length) {
    classList.innerHTML = '<section class="card"><p class="catalog-summary">Tidak ada buku yang cocok.</p></section>';
    return;
  }

  visibleGroups.forEach((group) => {
    const details = document.createElement("details");
    details.className = "class-card";
    details.open = group.code === "000";

    details.innerHTML = `
      <summary>
        <div class="class-card__title">
          <strong>${group.code} ${group.title}</strong>
          <span>${getThemeSummary(group.code)}</span>
        </div>
        <div class="class-card__count">${group.books.length}</div>
      </summary>
      <div class="class-card__body">
        <p class="class-card__meta">Kelompok ${group.code} sampai ${Number(group.code) + 99}. Urut dari nomor kecil ke besar.</p>
        <div class="book-table"></div>
      </div>
    `;

    const table = details.querySelector(".book-table");

    group.books.forEach((book) => {
      const row = document.createElement("article");
      row.className = "book-row";
      row.innerHTML = `
        <div class="book-row__top">
          <div>
            <p class="book-row__title">${book.title}</p>
            <div class="book-row__meta">No. buku: ${book.ddcText} | Pengarang: ${book.author}</div>
          </div>
          <div class="class-card__count">${book.themeCode}</div>
        </div>
        <div class="book-row__detail">
          Penerbit: ${book.publisher}<br />
          Tahun: ${book.year}<br />
          Eksemplar: ${book.copies}<br />
          Sumber: ${book.source}
        </div>
      `;
      table.appendChild(row);
    });

    classList.appendChild(details);
  });
}

async function init() {
  try {
    const response = await fetch(CSV_FILE);
    if (!response.ok) {
      throw new Error(`Gagal memuat CSV: ${response.status}`);
    }

    const rawCsv = await response.text();
    books = loadCsvToBooks(rawCsv);
    renderCatalog(books);
  } catch (error) {
    catalogSummary.textContent = "Data gagal dimuat. Pastikan file CSV berada di folder yang sama dengan website.";
    classList.innerHTML = "";
    console.error(error);
  }
}

catalogInput.addEventListener("input", () => {
  renderCatalog(filterBooks(catalogInput.value));
});

catalogClearBtn.addEventListener("click", () => {
  catalogInput.value = "";
  renderCatalog(books);
  catalogInput.focus();
});

init();
