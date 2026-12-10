// --- 0. PENGATURAN TEMA (NIGHT MODE / DAY MODE) ---
const themeToggleBtn = document.getElementById('themeToggleBtn');

function applyTheme(theme) {
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeToggleBtn.textContent = '☀️ Day Mode';
    } else {
        document.documentElement.removeAttribute('data-theme');
        themeToggleBtn.textContent = '🌙 Night Mode';
    }
    localStorage.setItem('atmos_theme', theme);
}

themeToggleBtn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(isDark ? 'light' : 'dark');
});

const savedTheme = localStorage.getItem('atmos_theme') || 'light';
applyTheme(savedTheme);

// --- 0A. PILIHAN WARNA TEMA (BIRU / HIJAU / ABU-ABU) ---
const COLOR_THEMES = ['biru', 'hijau', 'abu'];
const themeSwatchEls = document.querySelectorAll('.theme-swatch');

function applyColorTheme(color) {
    const finalColor = COLOR_THEMES.includes(color) ? color : 'biru';
    document.documentElement.setAttribute('data-color', finalColor);
    themeSwatchEls.forEach(btn => {
        const isActive = btn.dataset.color === finalColor;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
    });
    localStorage.setItem('atmos_color_theme', finalColor);
}

themeSwatchEls.forEach(btn => {
    btn.addEventListener('click', () => applyColorTheme(btn.dataset.color));
});

applyColorTheme(localStorage.getItem('atmos_color_theme') || 'biru');

// --- 0B. GAMBAR HEADER KUSTOM DENGAN TAMPILAN DEFAULT ---
const coverInputEl = document.getElementById('coverInput');
const resetCoverBtnEl = document.getElementById('resetCoverBtn');
const headerCoverImgEl = document.getElementById('headerCoverImg');
const headerDefaultBgEl = document.getElementById('headerDefaultBg');

const COVER_STORAGE_KEY = 'atmos_header_cover';

function renderHeaderCover(dataUrl) {
    if (dataUrl) {
        headerCoverImgEl.src = dataUrl;
        headerCoverImgEl.style.display = 'block';
        headerDefaultBgEl.style.display = 'none';
    } else {
        headerCoverImgEl.removeAttribute('src');
        headerCoverImgEl.style.display = 'none';
        headerDefaultBgEl.style.display = 'flex';
    }
}

renderHeaderCover(localStorage.getItem(COVER_STORAGE_KEY));

coverInputEl.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
        alert('Silakan pilih file gambar yang valid.');
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        try {
            localStorage.setItem(COVER_STORAGE_KEY, reader.result);
            renderHeaderCover(reader.result);
        } catch (err) {
            alert('Ukuran gambar terlalu besar untuk penyimpanan lokal browser.');
        }
    };
    reader.readAsDataURL(file);
    coverInputEl.value = '';
});

resetCoverBtnEl.addEventListener('click', () => {
    localStorage.removeItem(COVER_STORAGE_KEY);
    renderHeaderCover(null);
});

// --- 0C. SAPAAN OTOMATIS, NAMA PENGGUNA, & JAM REAL-TIME (FORMAT ":") ---
const greetingTextEl = document.getElementById('greetingText');
const greetingSubtextEl = document.getElementById('greetingSubtext');
const nameFormEl = document.getElementById('nameForm');
const nameInputEl = document.getElementById('nameInput');
const liveClockEl = document.getElementById('liveClock');

function getUserName() {
    return (localStorage.getItem('atmos_user_name') || '').trim();
}

function renderGreeting() {
    const hour = new Date().getHours();
    const name = getUserName();
    let salam = 'Selamat malam';
    let subtext = 'Tetap jaga ritme belajar dan istirahat yang cukup malam ini.';

    if (hour >= 4 && hour < 11) {
        salam = 'Selamat pagi';
        subtext = 'Awali hari dengan semangat baru dan cek kondisi cuaca pagi ini.';
    } else if (hour >= 11 && hour < 15) {
        salam = 'Selamat siang';
        subtext = 'Tetap fokus di sesi belajarmu dan perhatikan suhu siang ini.';
    } else if (hour >= 15 && hour < 18) {
        salam = 'Selamat sore';
        subtext = 'Sore hari sering membawa dinamika cuaca—siapkan payung bila perlu.';
    }

    greetingTextEl.textContent = name ? `${salam}, ${name}!` : `${salam}!`;
    greetingSubtextEl.textContent = name
        ? subtext
        : `${subtext} Masukkan namamu di kolom sebelah agar sapaan lebih personal.`;
    nameInputEl.value = name;
}

function formatColonTime(dateObj = new Date()) {
    const hh = String(dateObj.getHours()).padStart(2, '0');
    const mm = String(dateObj.getMinutes()).padStart(2, '0');
    const ss = String(dateObj.getSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
}

function formatShortTime(dateObj = new Date()) {
    const hh = String(dateObj.getHours()).padStart(2, '0');
    const mm = String(dateObj.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
}

function formatFullDateTime(ts) {
    if (!ts) return '-';
    const d = new Date(ts);
    if (Number.isNaN(d.getTime())) return String(ts);
    const dateStr = d.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
    return `${dateStr}, ${formatShortTime(d)}`;
}

function updateLiveClock() {
    if (!liveClockEl) return;
    liveClockEl.textContent = formatColonTime(new Date());
}

nameFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const cleanName = nameInputEl.value.trim();
    if (cleanName) {
        localStorage.setItem('atmos_user_name', cleanName);
    } else {
        localStorage.removeItem('atmos_user_name');
    }
    renderGreeting();
});

// --- 0D. PANEL ARSIP SLIDE-OUT ---
const archiveDrawerEl = document.getElementById('archiveDrawer');
const archiveBackdropEl = document.getElementById('archiveBackdrop');
const openArchiveBtnEl = document.getElementById('openArchiveBtn');
const closeArchiveBtnEl = document.getElementById('closeArchiveBtn');
const archiveCountBadgeEl = document.getElementById('archiveCountBadge');

function setArchiveOpen(isOpen) {
    archiveDrawerEl.classList.toggle('open', isOpen);
    archiveDrawerEl.setAttribute('aria-hidden', String(!isOpen));
    archiveBackdropEl.hidden = !isOpen;
    if (isOpen) {
        renderNoteList();
    }
}

openArchiveBtnEl.addEventListener('click', () => setArchiveOpen(true));
closeArchiveBtnEl.addEventListener('click', () => setArchiveOpen(false));
archiveBackdropEl.addEventListener('click', () => setArchiveOpen(false));

// --- 1. MANAJEMEN CATATAN, KATEGORI BEBAS, MATA KULIAH (KULIAH & PRAKTIKUM), RICH TEXT, ARSIP LANJUTAN ---
const CATEGORY_STORAGE_KEY = 'atmos_note_categories';
const COURSE_STORAGE_KEY = 'atmos_note_courses_v2';
const ACADEMIC_CATEGORIES = ['Kuliah', 'Praktikum'];

const DEFAULT_CATEGORIES = ['Kuliah', 'Praktikum', 'Cuaca & Iklim', 'Pribadi'];
const DEFAULT_COURSES = [
    'ME3101 - Analisis Data Cuaca dan Iklim',
    'ME3102 - Metode Prediksi Cuaca Numerik',
    'ME3103 - Meteorologi Tropis',
    'ME3104 - Pengantar Meteorologi Satelit',
    'ME3105 - Sistem Informasi Meteorologi'
];

let categories = JSON.parse(localStorage.getItem(CATEGORY_STORAGE_KEY)) || [...DEFAULT_CATEGORIES];
let courses = JSON.parse(localStorage.getItem(COURSE_STORAGE_KEY)) || [...DEFAULT_COURSES];

function isAcademicCategory(tag) {
    return ACADEMIC_CATEGORIES.some(c => c.toLowerCase() === (tag || '').trim().toLowerCase());
}

function normalizeNoteHtml(rawContent) {
    if (!rawContent) return '';
    if (/<[a-z][\s\S]*>/i.test(rawContent)) return rawContent;
    return rawContent
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br>');
}

const initialNow = Date.now();
let notes = JSON.parse(localStorage.getItem('atmos_notes')) || [
    {
        id: initialNow,
        createdAt: initialNow,
        updatedAt: initialNow,
        title: 'Ringkasan Dinamika Atmosfer',
        tag: 'Kuliah',
        course: 'ME3103 - Meteorologi Tropis',
        content: '<b>Poin penting hari ini:</b><ul><li>Konveksi lokal meningkat pada siang hingga sore hari.</li><li>Perhatikan perkembangan awan <i>Cumulonimbus</i> di wilayah cekungan.</li></ul>',
        images: [],
        updated: formatFullDateTime(initialNow)
    }
];

notes = notes.map((n, idx) => {
    const baseTs = n.createdAt ?? n.id ?? (Date.now() + idx);
    const editTs = n.updatedAt ?? baseTs;
    const tag = n.tag || 'Kuliah';
    return {
        ...n,
        id: n.id ?? baseTs,
        createdAt: baseTs,
        updatedAt: editTs,
        tag,
        course: isAcademicCategory(tag) ? (n.course || '') : '',
        content: normalizeNoteHtml(n.content || ''),
        images: Array.isArray(n.images) ? n.images : [],
        updated: formatFullDateTime(editTs)
    };
});

let activeNoteId = notes[0]?.id || null;
let selectedNoteIds = new Set();

const noteListEl = document.getElementById('noteList');
const noteTitleEl = document.getElementById('noteTitle');
const noteContentEl = document.getElementById('noteContent');
const noteTagEl = document.getElementById('noteTag');
const noteCourseSelectEl = document.getElementById('noteCourseSelect');
const newCategoryInputEl = document.getElementById('newCategoryInput');
const addCategoryBtnEl = document.getElementById('addCategoryBtn');
const noteImageInputEl = document.getElementById('noteImageInput');
const noteAttachmentsEl = document.getElementById('noteAttachments');
const saveStatusEl = document.getElementById('saveStatus');

// Elemen Kontrol Arsip
const archiveSearchInputEl = document.getElementById('archiveSearchInput');
const archiveCategoryFilterEl = document.getElementById('archiveCategoryFilter');
const archiveCourseFilterEl = document.getElementById('archiveCourseFilter');
const archiveSortSelectEl = document.getElementById('archiveSortSelect');
const selectAllNotesCheckboxEl = document.getElementById('selectAllNotesCheckbox');
const selectedCountLabelEl = document.getElementById('selectedCountLabel');
const exportFormatSelectEl = document.getElementById('exportFormatSelect');
const batchDownloadBtnEl = document.getElementById('batchDownloadBtn');
const batchDeleteBtnEl = document.getElementById('batchDeleteBtn');

function saveCategories() {
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(categories));
}

function saveCourses() {
    localStorage.setItem(COURSE_STORAGE_KEY, JSON.stringify(courses));
}

function ensureCourseExists(rawCourse) {
    const clean = (rawCourse || '').trim();
    if (!clean) return null;
    const existing = courses.find(c => c.toLowerCase() === clean.toLowerCase());
    if (existing) return existing;
    courses.push(clean);
    saveCourses();
    return clean;
}

function renderCourseSelectOptions(selectEl, selectedCourse = '', includeAddOption = true) {
    if (selectedCourse && !courses.includes(selectedCourse)) {
        courses.push(selectedCourse);
        saveCourses();
    }

    selectEl.innerHTML = '';
    const emptyOpt = document.createElement('option');
    emptyOpt.value = '';
    emptyOpt.textContent = '-- Pilih Mata Kuliah --';
    if (!selectedCourse) emptyOpt.selected = true;
    selectEl.appendChild(emptyOpt);

    courses.forEach(courseName => {
        const opt = document.createElement('option');
        opt.value = courseName;
        opt.textContent = courseName;
        if (courseName === selectedCourse) opt.selected = true;
        selectEl.appendChild(opt);
    });

    if (includeAddOption) {
        const addOpt = document.createElement('option');
        addOpt.value = '__ADD_COURSE__';
        addOpt.textContent = '+ Tambah Mata Kuliah...';
        selectEl.appendChild(addOpt);
    }
}

function syncEditorCourseDropdown(tag, selectedCourse = '') {
    if (isAcademicCategory(tag)) {
        noteCourseSelectEl.hidden = false;
        renderCourseSelectOptions(noteCourseSelectEl, selectedCourse, true);
    } else {
        noteCourseSelectEl.hidden = true;
        noteCourseSelectEl.value = '';
    }
}

function renderArchiveCourseFilter() {
    const currentVal = archiveCourseFilterEl.value || 'ALL';
    archiveCourseFilterEl.innerHTML = '<option value="ALL">Semua Mata Kuliah</option>';
    courses.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        if (c === currentVal) opt.selected = true;
        archiveCourseFilterEl.appendChild(opt);
    });
}

function renderCategoryOptions(selectedValue = '') {
    if (selectedValue && !categories.includes(selectedValue)) {
        categories.push(selectedValue);
        saveCategories();
    }

    noteTagEl.innerHTML = '';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        if (cat === selectedValue) {
            option.selected = true;
        }
        noteTagEl.appendChild(option);
    });

    // Sinkronkan filter kategori di panel arsip
    const currentFilter = archiveCategoryFilterEl.value || 'ALL';
    archiveCategoryFilterEl.innerHTML = '<option value="ALL">Semua Kategori</option>';
    categories.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        if (cat === currentFilter) opt.selected = true;
        archiveCategoryFilterEl.appendChild(opt);
    });

    renderArchiveCourseFilter();
}

function ensureCategoryExists(rawCat) {
    const clean = (rawCat || '').trim();
    if (!clean) return null;
    const existing = categories.find(c => c.toLowerCase() === clean.toLowerCase());
    if (existing) return existing;
    categories.push(clean);
    saveCategories();
    return clean;
}

function handleAddCategory() {
    const finalCat = ensureCategoryExists(newCategoryInputEl.value);
    if (!finalCat) return;

    renderCategoryOptions(finalCat);
    newCategoryInputEl.value = '';
    syncEditorCourseDropdown(finalCat, '');
    updateActiveNote();
}

addCategoryBtnEl.addEventListener('click', handleAddCategory);
newCategoryInputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        handleAddCategory();
    }
});

noteCourseSelectEl.addEventListener('change', () => {
    if (noteCourseSelectEl.value === '__ADD_COURSE__') {
        const inputCourse = prompt('Masukkan kode & nama mata kuliah baru (contoh: ME3106 - Nama Mata Kuliah):');
        const created = ensureCourseExists(inputCourse);
        const note = notes.find(n => n.id === activeNoteId);
        const fallback = note?.course || '';
        const finalCourse = created || fallback;
        renderCourseSelectOptions(noteCourseSelectEl, finalCourse, true);
        renderArchiveCourseFilter();
    }
    updateActiveNote();
});

function updateStorageIndicator() {
    const footerStorageEl = document.getElementById('footerStorageInfo');
    if (!footerStorageEl) return;
    try {
        const totalChars = JSON.stringify(localStorage).length;
        const kb = (totalChars / 1024).toFixed(1);
        footerStorageEl.textContent = `Penyimpanan Lokal: ${notes.length} catatan tersimpan (${kb} KB)`;
    } catch {
        footerStorageEl.textContent = `Penyimpanan Lokal: ${notes.length} catatan tersimpan`;
    }
}

function saveNotesToStorage() {
    try {
        localStorage.setItem('atmos_notes', JSON.stringify(notes));
        saveStatusEl.textContent = 'Tersimpan';
        updateStorageIndicator();
    } catch (err) {
        saveStatusEl.textContent = 'Penyimpanan penuh';
        alert('Penyimpanan lokal browser penuh. Coba hapus beberapa gambar lampiran.');
    }
}

// --- FITUR BERBAGI CATATAN VIA LINK (URL HASH) ---
function encodeNoteToShareLink(note) {
    const payload = {
        t: note.title || 'Catatan Tanpa Judul',
        g: note.tag || 'Umum',
        m: note.course || '',
        c: note.content || ''
    };
    const jsonStr = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(jsonStr);
    let binStr = '';
    bytes.forEach(b => {
        binStr += String.fromCharCode(b);
    });
    const base64Url = btoa(binStr).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const baseUrl = window.location.href.split('#')[0];
    return `${baseUrl}#share=${base64Url}`;
}

function shareNoteByLink(note) {
    if (!note) return;
    const shareUrl = encodeNoteToShareLink(note);
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl)
            .then(() => alert(`Tautan catatan "${note.title || 'Tanpa Judul'}" berhasil disalin ke clipboard!`))
            .catch(() => prompt('Salin tautan catatan berikut:', shareUrl));
    } else {
        prompt('Salin tautan catatan berikut:', shareUrl);
    }
}

function importSharedNoteFromUrl() {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#share=')) return;
    try {
        let base64 = hash.slice(7).replace(/-/g, '+').replace(/_/g, '/');
        while (base64.length % 4 !== 0) base64 += '=';
        const binStr = atob(base64);
        const bytes = Uint8Array.from(binStr, ch => ch.charCodeAt(0));
        const data = JSON.parse(new TextDecoder().decode(bytes));

        const cat = ensureCategoryExists(data.g) || categories[0] || 'Kuliah';
        const course = isAcademicCategory(cat) && data.m ? (ensureCourseExists(data.m) || '') : '';
        const now = Date.now();
        const importedNote = {
            id: now,
            createdAt: now,
            updatedAt: now,
            title: `${data.t || 'Catatan Bagikan'} (Tautan)`,
            tag: cat,
            course,
            content: normalizeNoteHtml(data.c || ''),
            images: [],
            updated: formatFullDateTime(now)
        };
        notes.unshift(importedNote);
        activeNoteId = importedNote.id;
        saveNotesToStorage();
        history.replaceState(null, '', window.location.pathname + window.location.search);
    } catch (err) {
        console.warn('Tautan berbagi tidak valid:', err);
    }
}

document.getElementById('shareActiveNoteBtn').addEventListener('click', () => {
    const note = notes.find(n => n.id === activeNoteId);
    shareNoteByLink(note);
});

// --- FITUR UNDUH CATATAN MULTI-FORMAT & BATCH DOWNLOAD TANPA ZIP ---
function htmlToPlainText(html) {
    const temp = document.createElement('div');
    temp.innerHTML = html || '';
    return temp.innerText || temp.textContent || '';
}

function htmlToMarkdown(html) {
    let md = html || '';
    md = md
        .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '# $1\n\n')
        .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '## $1\n\n')
        .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '### $1\n\n')
        .replace(/<blockquote[^>]*>(.*?)<\/blockquote>/gi, '> $1\n\n')
        .replace(/<(b|strong)[^>]*>(.*?)<\/\1>/gi, '**$2**')
        .replace(/<(i|em)[^>]*>(.*?)<\/\1>/gi, '*$2*')
        .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/p>|<\/div>/gi, '\n');
    return htmlToPlainText(md).trim();
}

function sanitizeFileName(name) {
    return (name || 'Catatan_Tanpa_Judul')
        .replace(/[\\/:*?"<>|]+/g, '_')
        .replace(/\s+/g, '_')
        .slice(0, 60);
}

function downloadSingleNoteFile(note, format) {
    const safeTitle = sanitizeFileName(note.title);
    const titleText = note.title || 'Catatan Tanpa Judul';
    const courseLine = isAcademicCategory(note.tag) && note.course ? `Mata Kuliah: ${note.course}\n` : '';
    const createdStr = formatFullDateTime(note.createdAt);
    const updatedStr = formatFullDateTime(note.updatedAt);

    let content = '';
    let mimeType = 'text/plain;charset=utf-8';
    let ext = format;

    if (format === 'txt') {
        content = `${titleText}\nKategori: ${note.tag}\n${courseLine}Dibuat: ${createdStr}\nDiubah: ${updatedStr}\n${'='.repeat(42)}\n\n${htmlToPlainText(note.content)}`;
    } else if (format === 'md') {
        const courseMd = isAcademicCategory(note.tag) && note.course ? `- **Mata Kuliah:** ${note.course}\n` : '';
        content = `# ${titleText}\n\n- **Kategori:** ${note.tag}\n${courseMd}- **Dibuat:** ${createdStr}\n- **Terakhir Diubah:** ${updatedStr}\n\n---\n\n${htmlToMarkdown(note.content)}`;
        mimeType = 'text/markdown;charset=utf-8';
    } else if (format === 'json') {
        content = JSON.stringify({
            title: titleText,
            category: note.tag,
            course: isAcademicCategory(note.tag) ? (note.course || null) : null,
            createdAt: createdStr,
            updatedAt: updatedStr,
            contentHtml: note.content,
            contentText: htmlToPlainText(note.content)
        }, null, 2);
        mimeType = 'application/json;charset=utf-8';
    } else if (format === 'doc' || format === 'html') {
        const docTitle = titleText.replace(/</g, '&lt;');
        const courseHtml = isAcademicCategory(note.tag) && note.course ? ` | <strong>Mata Kuliah:</strong> ${note.course}` : '';
        content = `<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8"><title>${docTitle}</title></head>
<body style="font-family: Calibri, Arial, sans-serif; line-height: 1.6; max-width: 760px; margin: 24px auto;">
<h1>${docTitle}</h1>
<p style="color: #555; font-size: 13px;"><strong>Kategori:</strong> ${note.tag}${courseHtml}<br><strong>Dibuat:</strong> ${createdStr} | <strong>Diubah:</strong> ${updatedStr}</p>
<hr>
<div>${note.content || ''}</div>
</body>
</html>`;
        mimeType = format === 'doc' ? 'application/msword;charset=utf-8' : 'text/html;charset=utf-8';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeTitle}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function batchDownloadNotes(noteListToDownload, format) {
    if (!noteListToDownload.length) {
        alert('Pilih minimal satu catatan terlebih dahulu untuk diunduh.');
        return;
    }
    noteListToDownload.forEach((note, index) => {
        setTimeout(() => {
            downloadSingleNoteFile(note, format);
        }, index * 320);
    });
}

// --- FILTER, SORTIR, & RENDER DAFTAR ARSIP ---
function getFilteredAndSortedNotes() {
    const query = (archiveSearchInputEl.value || '').trim().toLowerCase();
    const catFilter = archiveCategoryFilterEl.value || 'ALL';
    const courseFilter = archiveCourseFilterEl.value || 'ALL';
    const sortBy = archiveSortSelectEl.value || 'updated_desc';

    const filtered = notes.filter(note => {
        const matchesCat = catFilter === 'ALL' || note.tag === catFilter;
        if (!matchesCat) return false;

        const matchesCourse = courseFilter === 'ALL' || (isAcademicCategory(note.tag) && note.course === courseFilter);
        if (!matchesCourse) return false;

        if (!query) return true;
        const plainBody = htmlToPlainText(note.content).toLowerCase();
        return (
            (note.title || '').toLowerCase().includes(query) ||
            (note.tag || '').toLowerCase().includes(query) ||
            (note.course || '').toLowerCase().includes(query) ||
            plainBody.includes(query)
        );
    });

    filtered.sort((a, b) => {
        if (sortBy === 'created_desc') return (b.createdAt || b.id) - (a.createdAt || a.id);
        if (sortBy === 'created_asc') return (a.createdAt || a.id) - (b.createdAt || b.id);
        if (sortBy === 'course_az') {
            const cA = isAcademicCategory(a.tag) && a.course ? a.course : 'zzz';
            const cB = isAcademicCategory(b.tag) && b.course ? b.course : 'zzz';
            const cmp = cA.localeCompare(cB, 'id');
            return cmp !== 0 ? cmp : (b.updatedAt || b.id) - (a.updatedAt || a.id);
        }
        if (sortBy === 'az') return (a.title || 'Catatan Tanpa Judul').localeCompare(b.title || 'Catatan Tanpa Judul', 'id');
        if (sortBy === 'za') return (b.title || 'Catatan Tanpa Judul').localeCompare(a.title || 'Catatan Tanpa Judul', 'id');
        return (b.updatedAt || b.createdAt || b.id) - (a.updatedAt || a.createdAt || a.id); // updated_desc
    });

    return filtered;
}

function syncBatchSelectionUi(visibleNotes) {
    selectedCountLabelEl.textContent = String(selectedNoteIds.size);
    if (visibleNotes.length === 0) {
        selectAllNotesCheckboxEl.checked = false;
        selectAllNotesCheckboxEl.indeterminate = false;
        return;
    }
    const selectedVisibleCount = visibleNotes.filter(n => selectedNoteIds.has(n.id)).length;
    selectAllNotesCheckboxEl.checked = selectedVisibleCount === visibleNotes.length;
    selectAllNotesCheckboxEl.indeterminate = selectedVisibleCount > 0 && selectedVisibleCount < visibleNotes.length;
}

function renderNoteList() {
    noteListEl.innerHTML = '';
    if (archiveCountBadgeEl) {
        archiveCountBadgeEl.textContent = String(notes.length);
    }

    const visibleNotes = getFilteredAndSortedNotes();
    syncBatchSelectionUi(visibleNotes);

    if (visibleNotes.length === 0) {
        noteListEl.innerHTML = '<li class="archive-empty">Tidak ada catatan yang cocok dengan pencarian/filter.</li>';
        return;
    }

    visibleNotes.forEach(note => {
        const li = document.createElement('li');
        li.className = `note-item ${note.id === activeNoteId ? 'active' : ''}`;

        // Checkbox Pilih Catatan
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'note-select-checkbox';
        checkbox.checked = selectedNoteIds.has(note.id);
        checkbox.title = 'Pilih catatan ini';
        checkbox.addEventListener('change', () => {
            if (checkbox.checked) {
                selectedNoteIds.add(note.id);
            } else {
                selectedNoteIds.delete(note.id);
            }
            syncBatchSelectionUi(visibleNotes);
        });

        // Area Info Catatan
        const bodyDiv = document.createElement('div');
        bodyDiv.className = 'note-item-body';
        const imgInfo = note.images?.length ? ` • 🖼 ${note.images.length}` : '';
        const courseBadgeText = isAcademicCategory(note.tag) && note.course ? ` • 📘 ${note.course}` : '';

        const titleDiv = document.createElement('div');
        titleDiv.className = 'note-item-title';
        titleDiv.textContent = note.title || 'Catatan Tanpa Judul';
        titleDiv.onclick = () => {
            selectNote(note.id);
            setArchiveOpen(false);
        };

        const metaDiv = document.createElement('div');
        metaDiv.className = 'note-item-meta';
        metaDiv.textContent = `${note.tag}${courseBadgeText}${imgInfo}`;
        metaDiv.onclick = () => {
            selectNote(note.id);
            setArchiveOpen(false);
        };

        // Informasi Tanggal & Waktu Dibuat serta Terakhir Diubah
        const timeDiv = document.createElement('div');
        timeDiv.className = 'note-item-timestamps';
        timeDiv.innerHTML = `Dibuat: ${formatFullDateTime(note.createdAt)}<br>Diubah: ${formatFullDateTime(note.updatedAt)}`;
        timeDiv.onclick = () => {
            selectNote(note.id);
            setArchiveOpen(false);
        };

        // Bar Aksi Langsung per Item (Kategori Bebas + Mata Kuliah jika Kuliah/Praktikum + Unduh + Share + Hapus)
        const toolsDiv = document.createElement('div');
        toolsDiv.className = 'note-item-tools';

        const catSelect = document.createElement('select');
        catSelect.className = 'note-item-cat-select';
        catSelect.title = 'Ubah kategori catatan';
        categories.forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat;
            opt.textContent = cat;
            if (cat === note.tag) opt.selected = true;
            catSelect.appendChild(opt);
        });
        const customOpt = document.createElement('option');
        customOpt.value = '__CUSTOM__';
        customOpt.textContent = '+ Kategori baru...';
        catSelect.appendChild(customOpt);

        catSelect.addEventListener('change', () => {
            if (catSelect.value === '__CUSTOM__') {
                const customName = prompt('Masukkan nama kategori baru:');
                const created = ensureCategoryExists(customName);
                if (created) {
                    note.tag = created;
                }
            } else {
                note.tag = catSelect.value;
            }
            if (!isAcademicCategory(note.tag)) {
                note.course = '';
            }
            note.updatedAt = Date.now();
            note.updated = formatFullDateTime(note.updatedAt);
            saveNotesToStorage();
            renderCategoryOptions(note.tag);
            if (note.id === activeNoteId) {
                noteTagEl.value = note.tag;
                syncEditorCourseDropdown(note.tag, note.course);
            }
            renderNoteList();
        });

        toolsDiv.appendChild(catSelect);

        // Drop-down Mata Kuliah khusus bila kategori Kuliah atau Praktikum
        if (isAcademicCategory(note.tag)) {
            const itemCourseSelect = document.createElement('select');
            itemCourseSelect.className = 'note-item-cat-select';
            itemCourseSelect.title = 'Pilih mata kuliah';
            renderCourseSelectOptions(itemCourseSelect, note.course || '', true);

            itemCourseSelect.addEventListener('change', () => {
                if (itemCourseSelect.value === '__ADD_COURSE__') {
                    const newCourse = prompt('Masukkan kode & nama mata kuliah baru (contoh: ME3106 - Nama Mata Kuliah):');
                    const createdCourse = ensureCourseExists(newCourse);
                    if (createdCourse) {
                        note.course = createdCourse;
                    }
                } else {
                    note.course = itemCourseSelect.value;
                }
                note.updatedAt = Date.now();
                note.updated = formatFullDateTime(note.updatedAt);
                saveNotesToStorage();
                renderArchiveCourseFilter();
                if (note.id === activeNoteId) {
                    syncEditorCourseDropdown(note.tag, note.course);
                }
                renderNoteList();
            });

            toolsDiv.appendChild(itemCourseSelect);
        }

        const dlBtn = document.createElement('button');
        dlBtn.type = 'button';
        dlBtn.className = 'note-mini-action';
        dlBtn.textContent = '⬇';
        dlBtn.title = `Unduh (${exportFormatSelectEl.value.toUpperCase()})`;
        dlBtn.onclick = () => downloadSingleNoteFile(note, exportFormatSelectEl.value);

        const shareBtn = document.createElement('button');
        shareBtn.type = 'button';
        shareBtn.className = 'note-mini-action';
        shareBtn.textContent = '🔗';
        shareBtn.title = 'Bagikan lewat link';
        shareBtn.onclick = () => shareNoteByLink(note);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'note-mini-action del';
        delBtn.textContent = '🗑';
        delBtn.title = 'Hapus catatan ini';
        delBtn.onclick = () => deleteNotesByIds([note.id]);

        toolsDiv.appendChild(dlBtn);
        toolsDiv.appendChild(shareBtn);
        toolsDiv.appendChild(delBtn);

        bodyDiv.appendChild(titleDiv);
        bodyDiv.appendChild(metaDiv);
        bodyDiv.appendChild(timeDiv);
        bodyDiv.appendChild(toolsDiv);

        li.appendChild(checkbox);
        li.appendChild(bodyDiv);
        noteListEl.appendChild(li);
    });
}

function deleteNotesByIds(idsToDelete) {
    if (!idsToDelete.length) return;
    if (notes.length - idsToDelete.length < 1) {
        alert('Minimal sisakan 1 catatan di workspace.');
        return;
    }
    const idSet = new Set(idsToDelete);
    notes = notes.filter(n => !idSet.has(n.id));
    idsToDelete.forEach(id => selectedNoteIds.delete(id));
    saveNotesToStorage();

    if (idSet.has(activeNoteId)) {
        selectNote(notes[0].id);
    } else {
        renderNoteList();
    }
}

archiveSearchInputEl.addEventListener('input', renderNoteList);
archiveCategoryFilterEl.addEventListener('change', renderNoteList);
archiveCourseFilterEl.addEventListener('change', renderNoteList);
archiveSortSelectEl.addEventListener('change', renderNoteList);

selectAllNotesCheckboxEl.addEventListener('change', () => {
    const visibleNotes = getFilteredAndSortedNotes();
    if (selectAllNotesCheckboxEl.checked) {
        visibleNotes.forEach(n => selectedNoteIds.add(n.id));
    } else {
        visibleNotes.forEach(n => selectedNoteIds.delete(n.id));
    }
    renderNoteList();
});

batchDownloadBtnEl.addEventListener('click', () => {
    const selectedNotes = notes.filter(n => selectedNoteIds.has(n.id));
    batchDownloadNotes(selectedNotes, exportFormatSelectEl.value);
});

batchDeleteBtnEl.addEventListener('click', () => {
    if (selectedNoteIds.size === 0) {
        alert('Pilih minimal satu catatan untuk dihapus.');
        return;
    }
    if (confirm(`Hapus ${selectedNoteIds.size} catatan yang dipilih?`)) {
        deleteNotesByIds(Array.from(selectedNoteIds));
    }
});

// --- LAMPIRAN GAMBAR & EDITOR RICH TEXT ---
function renderNoteAttachments(note) {
    noteAttachmentsEl.innerHTML = '';
    if (!note || !Array.isArray(note.images) || note.images.length === 0) return;

    note.images.forEach((imgData, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'note-attachment-item';

        const img = document.createElement('img');
        img.src = imgData;
        img.alt = `Lampiran gambar ${index + 1}`;

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'note-attachment-remove';
        removeBtn.title = 'Hapus gambar';
        removeBtn.textContent = '×';
        removeBtn.onclick = () => {
            note.images.splice(index, 1);
            note.updatedAt = Date.now();
            note.updated = formatFullDateTime(note.updatedAt);
            saveNotesToStorage();
            renderNoteAttachments(note);
            renderNoteList();
        };

        itemDiv.appendChild(img);
        itemDiv.appendChild(removeBtn);
        noteAttachmentsEl.appendChild(itemDiv);
    });
}

noteImageInputEl.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
        alert('Silakan pilih file gambar yang valid.');
        return;
    }
    const note = notes.find(n => n.id === activeNoteId);
    if (!note) return;

    const reader = new FileReader();
    reader.onload = () => {
        const previousImages = [...note.images];
        note.images.push(reader.result);
        note.updatedAt = Date.now();
        note.updated = formatFullDateTime(note.updatedAt);
        try {
            localStorage.setItem('atmos_notes', JSON.stringify(notes));
            saveStatusEl.textContent = 'Tersimpan';
            renderNoteAttachments(note);
            renderNoteList();
            updateStorageIndicator();
        } catch (err) {
            note.images = previousImages;
            alert('Ukuran gambar terlalu besar untuk penyimpanan lokal browser.');
        }
    };
    reader.readAsDataURL(file);
    noteImageInputEl.value = '';
});

function selectNote(id) {
    activeNoteId = id;
    const note = notes.find(n => n.id === id);
    if (!note) return;
    renderCategoryOptions(note.tag);
    noteTitleEl.value = note.title;
    noteContentEl.innerHTML = note.content;
    noteTagEl.value = note.tag;
    syncEditorCourseDropdown(note.tag, note.course || '');
    renderNoteAttachments(note);
    renderNoteList();
}

function updateActiveNote() {
    const note = notes.find(n => n.id === activeNoteId);
    if (!note) return;
    note.title = noteTitleEl.value;
    note.content = noteContentEl.innerHTML;
    note.tag = noteTagEl.value;
    if (isAcademicCategory(note.tag)) {
        note.course = noteCourseSelectEl.value === '__ADD_COURSE__' ? (note.course || '') : noteCourseSelectEl.value;
    } else {
        note.course = '';
    }
    note.updatedAt = Date.now();
    note.updated = formatFullDateTime(note.updatedAt);
    saveStatusEl.textContent = 'Menyimpan...';
    saveNotesToStorage();
    renderNoteList();
}

noteTitleEl.addEventListener('input', updateActiveNote);
noteContentEl.addEventListener('input', updateActiveNote);
noteTagEl.addEventListener('change', () => {
    const note = notes.find(n => n.id === activeNoteId);
    syncEditorCourseDropdown(noteTagEl.value, note?.course || '');
    updateActiveNote();
});

// Toolbar Formatting Ala Word / Google Docs
document.querySelectorAll('#richFormatToolbar .fmt-btn').forEach(btn => {
    btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        const cmd = btn.getAttribute('data-cmd');
        document.execCommand(cmd, false, null);
        updateActiveNote();
    });
});

document.getElementById('formatBlockSelect').addEventListener('change', (e) => {
    noteContentEl.focus();
    document.execCommand('formatBlock', false, e.target.value);
    updateActiveNote();
});

document.getElementById('fontFamilySelect').addEventListener('change', (e) => {
    noteContentEl.focus();
    document.execCommand('fontName', false, e.target.value);
    updateActiveNote();
});

document.getElementById('fontSizeSelect').addEventListener('change', (e) => {
    noteContentEl.focus();
    document.execCommand('fontSize', false, e.target.value);
    updateActiveNote();
});

document.getElementById('foreColorInput').addEventListener('input', (e) => {
    noteContentEl.focus();
    document.execCommand('foreColor', false, e.target.value);
    updateActiveNote();
});

document.getElementById('hiliteColorInput').addEventListener('input', (e) => {
    noteContentEl.focus();
    if (!document.execCommand('hiliteColor', false, e.target.value)) {
        document.execCommand('backColor', false, e.target.value);
    }
    updateActiveNote();
});

document.getElementById('newNoteBtn').addEventListener('click', () => {
    const now = Date.now();
    const defaultTag = categories[0] || 'Kuliah';
    const newNote = {
        id: now,
        createdAt: now,
        updatedAt: now,
        title: '',
        tag: defaultTag,
        course: '',
        content: '',
        images: [],
        updated: formatFullDateTime(now)
    };
    notes.unshift(newNote);
    saveNotesToStorage();
    selectNote(newNote.id);
    setArchiveOpen(false);
    noteTitleEl.focus();
});

document.getElementById('deleteNoteBtn').addEventListener('click', () => {
    deleteNotesByIds([activeNoteId]);
});

// --- 2. TO-DO LIST HARIAN DENGAN TENGGAT TANGGAL & WAKTU + NOTIFIKASI ---
let todos = JSON.parse(localStorage.getItem('atmos_todos')) || [
    { id: 1, text: 'Review materi cuaca & iklim', deadline: '', done: false, notified: false },
    { id: 2, text: 'Cek prakiraan cuaca harian', deadline: '', done: true, notified: false }
];

const todoFormEl = document.getElementById('todoForm');
const todoInputEl = document.getElementById('todoInput');
const todoDeadlineInputEl = document.getElementById('todoDeadlineInput');
const todoListEl = document.getElementById('todoList');
const deadlineToastContainerEl = document.getElementById('deadlineToastContainer');
const enableNotifBtnEl = document.getElementById('enableNotifBtn');

function saveTodos() {
    localStorage.setItem('atmos_todos', JSON.stringify(todos));
}

function getDeadlineStatus(deadlineStr, done) {
    if (!deadlineStr) return { state: 'none', label: '' };
    const targetMs = new Date(deadlineStr).getTime();
    if (Number.isNaN(targetMs)) return { state: 'none', label: '' };

    const d = new Date(targetMs);
    const datePart = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    const timePart = formatShortTime(d);
    const formatted = `${datePart}, ${timePart}`;

    if (done) return { state: 'done', label: `⏰ ${formatted}` };

    const diffMins = Math.round((targetMs - Date.now()) / 60000);
    if (diffMins < 0) {
        return { state: 'overdue', label: `⚠ Terlewat (${formatted})` };
    }
    if (diffMins <= 30) {
        return { state: 'urgent', label: `🔔 ${diffMins === 0 ? 'Sekarang!' : `${diffMins} mnt lagi`} (${formatted})` };
    }
    return { state: 'normal', label: `⏰ ${formatted}` };
}

function showDeadlineReminder(todo, diffMins) {
    const timeInfo = diffMins <= 0 ? 'sudah tiba / terlewat!' : `tinggal ${diffMins} menit lagi!`;

    const toast = document.createElement('div');
    toast.className = 'deadline-toast';
    toast.innerHTML = `
        <div>
            <strong>⏰ Pengingat Tenggat Tugas</strong>
            <span>"${todo.text}" ${timeInfo}</span>
        </div>
        <button type="button" title="Tutup">×</button>
    `;
    toast.querySelector('button').onclick = () => toast.remove();
    deadlineToastContainerEl.appendChild(toast);
    setTimeout(() => toast.remove(), 12000);

    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Pengingat Tenggat AtmosNote', {
            body: `Tugas "${todo.text}" ${timeInfo}`
        });
    }
}

function checkTodoDeadlines() {
    let changed = false;
    const now = Date.now();

    todos.forEach(todo => {
        if (todo.done || !todo.deadline || todo.notified) return;
        const targetMs = new Date(todo.deadline).getTime();
        if (Number.isNaN(targetMs)) return;

        const diffMins = Math.round((targetMs - now) / 60000);
        if (diffMins <= 30 && diffMins >= -1440) {
            todo.notified = true;
            changed = true;
            showDeadlineReminder(todo, diffMins);
        }
    });

    if (changed) {
        saveTodos();
    }
    renderTodos();
}

enableNotifBtnEl.addEventListener('click', async () => {
    if (!('Notification' in window)) {
        alert('Browser ini tidak mendukung notifikasi sistem, pengingat tetap muncul di layar.');
        return;
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
        enableNotifBtnEl.textContent = '🔔 Aktif';
        alert('Notifikasi browser berhasil diaktifkan!');
    } else {
        alert('Izin notifikasi ditolak browser. Pengingat visual di layar tetap aktif.');
    }
});

if ('Notification' in window && Notification.permission === 'granted') {
    enableNotifBtnEl.textContent = '🔔 Aktif';
}

function renderTodos() {
    todoListEl.innerHTML = '';
    todos.forEach(todo => {
        const status = getDeadlineStatus(todo.deadline, todo.done);
        const li = document.createElement('li');
        li.className = `todo-item ${status.state === 'urgent' ? 'urgent' : ''} ${status.state === 'overdue' ? 'overdue' : ''}`;

        const leftDiv = document.createElement('div');
        leftDiv.className = 'todo-left';
        leftDiv.onclick = () => {
            todo.done = !todo.done;
            saveTodos();
            renderTodos();
        };

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = todo.done;

        const infoDiv = document.createElement('div');
        infoDiv.className = 'todo-info';

        const span = document.createElement('span');
        span.className = `todo-text ${todo.done ? 'done' : ''}`;
        span.textContent = todo.text;
        infoDiv.appendChild(span);

        if (status.label) {
            const badge = document.createElement('small');
            badge.className = `todo-deadline-badge ${status.state}`;
            badge.textContent = status.label;
            infoDiv.appendChild(badge);
        }

        leftDiv.appendChild(checkbox);
        leftDiv.appendChild(infoDiv);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'todo-delete';
        delBtn.title = 'Hapus tugas';
        delBtn.textContent = '×';
        delBtn.onclick = () => {
            todos = todos.filter(t => t.id !== todo.id);
            saveTodos();
            renderTodos();
        };

        li.appendChild(leftDiv);
        li.appendChild(delBtn);
        todoListEl.appendChild(li);
    });
}

todoFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = todoInputEl.value.trim();
    if (!text) return;
    todos.unshift({
        id: Date.now(),
        text,
        deadline: todoDeadlineInputEl.value || '',
        done: false,
        notified: false
    });
    todoInputEl.value = '';
    todoDeadlineInputEl.value = '';
    saveTodos();
    checkTodoDeadlines();
});

// --- 3. STUDY TIMER ---
const TIMER_CONFIG_KEY = 'atmos_timer_config';
let timerConfig = JSON.parse(localStorage.getItem(TIMER_CONFIG_KEY)) || {
    focus: 25,
    break: 5
};

let currentMode = 'focus';
let totalSeconds = timerConfig.focus * 60;
let timerInterval = null;

const timerDisplayEl = document.getElementById('timerDisplay');
const focusModeBtnEl = document.getElementById('focusModeBtn');
const breakModeBtnEl = document.getElementById('breakModeBtn');
const focusMinutesInputEl = document.getElementById('focusMinutesInput');
const breakMinutesInputEl = document.getElementById('breakMinutesInput');
const timerSettingsFormEl = document.getElementById('timerSettingsForm');

function syncTimerLabelsAndInputs() {
    focusModeBtnEl.textContent = `Fokus ${timerConfig.focus}m`;
    breakModeBtnEl.textContent = `Istirahat ${timerConfig.break}m`;
    focusMinutesInputEl.value = timerConfig.focus;
    breakMinutesInputEl.value = timerConfig.break;

    focusModeBtnEl.classList.toggle('active', currentMode === 'focus');
    breakModeBtnEl.classList.toggle('active', currentMode === 'break');
}

function updateTimerDisplay() {
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    timerDisplayEl.textContent = `${mins}:${secs}`;
}

function switchTimerMode(mode) {
    clearInterval(timerInterval);
    timerInterval = null;
    currentMode = mode;
    syncTimerLabelsAndInputs();
    totalSeconds = (mode === 'focus' ? timerConfig.focus : timerConfig.break) * 60;
    updateTimerDisplay();
}

focusModeBtnEl.addEventListener('click', () => switchTimerMode('focus'));
breakModeBtnEl.addEventListener('click', () => switchTimerMode('break'));

timerSettingsFormEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const newFocus = parseInt(focusMinutesInputEl.value, 10);
    const newBreak = parseInt(breakMinutesInputEl.value, 10);

    if (isNaN(newFocus) || newFocus < 1 || isNaN(newBreak) || newBreak < 1) {
        alert('Durasi fokus dan istirahat minimal 1 menit.');
        return;
    }

    timerConfig = {
        focus: Math.min(newFocus, 180),
        break: Math.min(newBreak, 60)
    };
    localStorage.setItem(TIMER_CONFIG_KEY, JSON.stringify(timerConfig));

    clearInterval(timerInterval);
    timerInterval = null;
    syncTimerLabelsAndInputs();
    totalSeconds = (currentMode === 'focus' ? timerConfig.focus : timerConfig.break) * 60;
    updateTimerDisplay();
});

document.getElementById('startTimer').addEventListener('click', () => {
    if (timerInterval) return;
    timerInterval = setInterval(() => {
        if (totalSeconds > 0) {
            totalSeconds--;
            updateTimerDisplay();
        } else {
            clearInterval(timerInterval);
            timerInterval = null;
            alert('Waktu sesi selesai! Saatnya istirahat sejenak atau lanjut sesi berikutnya.');
        }
    }, 1000);
});

document.getElementById('pauseTimer').addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
});

document.getElementById('resetTimer').addEventListener('click', () => {
    clearInterval(timerInterval);
    timerInterval = null;
    totalSeconds = (currentMode === 'focus' ? timerConfig.focus : timerConfig.break) * 60;
    updateTimerDisplay();
});

// --- 3B. PLAY LAGU ---
const audioFileInputEl = document.getElementById('audioFileInput');
const audioTrackNameEl = document.getElementById('audioTrackName');
const playAudioBtnEl = document.getElementById('playAudioBtn');
const stopAudioBtnEl = document.getElementById('stopAudioBtn');
const loopAudioBtnEl = document.getElementById('loopAudioBtn');
const audioPlayerEl = document.getElementById('audioPlayer');

let currentAudioUrl = null;
let isLooping = false;

function syncAudioButtons() {
    const isPlaying = !audioPlayerEl.paused && Boolean(audioPlayerEl.src);
    playAudioBtnEl.textContent = isPlaying ? '⏸ Pause' : '▶ Play';
    loopAudioBtnEl.textContent = isLooping ? '🔁 Loop: On' : '🔁 Loop: Off';
    loopAudioBtnEl.classList.toggle('active', isLooping);
    loopAudioBtnEl.setAttribute('aria-pressed', String(isLooping));
}

audioFileInputEl.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
        alert('Silakan pilih file audio yang valid.');
        return;
    }

    if (currentAudioUrl) {
        URL.revokeObjectURL(currentAudioUrl);
    }

    currentAudioUrl = URL.createObjectURL(file);
    audioPlayerEl.src = currentAudioUrl;
    audioPlayerEl.loop = isLooping;
    audioTrackNameEl.textContent = file.name;
    audioPlayerEl.play().catch(() => {});
    syncAudioButtons();
    audioFileInputEl.value = '';
});

playAudioBtnEl.addEventListener('click', () => {
    if (!audioPlayerEl.src) {
        alert('Pilih file audio terlebih dahulu lewat tombol "Pilih File Audio".');
        return;
    }
    if (audioPlayerEl.paused) {
        audioPlayerEl.play().catch(() => {});
    } else {
        audioPlayerEl.pause();
    }
    syncAudioButtons();
});

stopAudioBtnEl.addEventListener('click', () => {
    if (!audioPlayerEl.src) return;
    audioPlayerEl.pause();
    audioPlayerEl.currentTime = 0;
    syncAudioButtons();
});

loopAudioBtnEl.addEventListener('click', () => {
    isLooping = !isLooping;
    audioPlayerEl.loop = isLooping;
    syncAudioButtons();
});

audioPlayerEl.addEventListener('ended', syncAudioButtons);
audioPlayerEl.addEventListener('play', syncAudioButtons);
audioPlayerEl.addEventListener('pause', syncAudioButtons);

// --- 4. CUACA TERKINI ---
const CITIES = {
    bandung: { name: 'Bandung', lat: -6.9175, lon: 107.6191 },
    jakarta: { name: 'Jakarta', lat: -6.2088, lon: 106.8456 },
    yogyakarta: { name: 'Yogyakarta', lat: -7.7956, lon: 110.3695 },
    surabaya: { name: 'Surabaya', lat: -7.2575, lon: 112.7521 },
    denpasar: { name: 'Denpasar', lat: -8.6705, lon: 115.2126 }
};

const citySelectEl = document.getElementById('citySelect');
const savedCity = localStorage.getItem('atmos_city') || 'bandung';
if (CITIES[savedCity]) {
    citySelectEl.value = savedCity;
}

function setTodayDateLabel() {
    const dateEl = document.getElementById('weatherDate');
    const now = new Date();
    dateEl.textContent = now.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

async function loadWeather() {
    setTodayDateLabel();
    const cityKey = citySelectEl.value;
    const city = CITIES[cityKey] || CITIES.bandung;
    localStorage.setItem('atmos_city', cityKey);

    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FJakarta`;
        const res = await fetch(url);
        const data = await res.json();
        const cur = data.current;
        const daily = data.daily;

        document.getElementById('weatherTemp').textContent = `${Math.round(cur.temperature_2m)}°C`;
        document.getElementById('weatherHumidity').textContent = `${cur.relative_humidity_2m}%`;
        document.getElementById('weatherWind').textContent = `${Math.round(cur.wind_speed_10m)} km/j`;

        if (daily?.temperature_2m_max?.[0] != null && daily?.temperature_2m_min?.[0] != null) {
            document.getElementById('weatherRange').textContent =
                `${Math.round(daily.temperature_2m_max[0])}° / ${Math.round(daily.temperature_2m_min[0])}°`;
        }

        const code = cur.weather_code;
        let desc = 'Cerah Berawan';
        let tip = `Cuaca di ${city.name} cukup kondusif untuk beraktivitas.`;
        if (code >= 51 && code <= 67) {
            desc = 'Hujan Ringan - Sedang';
            tip = `Siapkan payung atau jas hujan saat beraktivitas di ${city.name}.`;
        } else if (code >= 80) {
            desc = 'Hujan Lebat / Konvektif';
            tip = `Waspada genangan dan jarak pandang terbatas di sekitar ${city.name}.`;
        } else if (code >= 1 && code <= 3) {
            desc = 'Berawan Sebagian';
            tip = `Langit berawan sebagian di ${city.name}; tetap jaga hidrasi.`;
        }
        document.getElementById('weatherCondition').textContent = desc;
        document.getElementById('weatherTip').textContent = tip;
    } catch (err) {
        console.log('Menggunakan data cuaca cadangan.');
    }
}

citySelectEl.addEventListener('change', loadWeather);
document.getElementById('refreshWeatherBtn').addEventListener('click', loadWeather);

// --- 5. INFO TERKINI REAL-TIME (BMKG LIVE + PORTAL + CATATAN INFO) ---
const liveBmkgBoxEl = document.getElementById('liveBmkgBox');

async function loadLiveBmkgFeed() {
    if (!liveBmkgBoxEl) return;
    try {
        const res = await fetch('https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json');
        const data = await res.json();
        const g = data?.Infogempa?.gempa;
        if (!g) throw new Error('Format data tidak sesuai');

        liveBmkgBoxEl.innerHTML = `
            <strong>🔴 BMKG Real-Time (${g.Tanggal} • ${g.Jam})</strong>
            Gempa M ${g.Magnitude} (Kedalaman ${g.Kedalaman}) — ${g.Wilayah}. <i>${g.Potensi}</i>
        `;
    } catch (err) {
        liveBmkgBoxEl.innerHTML = `
            <strong>🟢 Pemantauan Atmosfer & Kebencanaan Live</strong>
            Gunakan tombol portal di atas untuk melihat radar angin, citra satelit Himawari-9, dan peringatan dini BMKG secara real-time.
        `;
    }
}

let newsItems = JSON.parse(localStorage.getItem('atmos_news')) || [
    {
        id: 1,
        tag: 'Radar & Satelit',
        title: 'Pantauan Awan Konvektif Indonesia',
        desc: 'Cek pergerakan awan hujan secara langsung melalui Satelit Himawari-9 BMKG atau Windy.',
        url: 'https://satelit.bmkg.go.id/'
    },
    {
        id: 2,
        tag: 'Peringatan Dini',
        title: 'Nowcasting Cuaca Ekstrem BMKG',
        desc: 'Pembaruan peringatan dini cuaca jangka pendek per kabupaten/kota di seluruh Indonesia.',
        url: 'https://nowcasting.bmkg.go.id/'
    }
];

newsItems = newsItems.map((item, idx) => ({
    ...item,
    id: item.id ?? (Date.now() + idx)
}));

function saveNews() {
    localStorage.setItem('atmos_news', JSON.stringify(newsItems));
}

function renderNews() {
    const feedEl = document.getElementById('newsFeed');
    feedEl.innerHTML = '';

    if (newsItems.length === 0) {
        feedEl.innerHTML = '<p class="news-empty">Belum ada info tambahan. Klik "+ Info" untuk menambahkan.</p>';
        return;
    }

    newsItems.forEach(item => {
        const div = document.createElement('div');
        div.className = 'news-item';

        const topRow = document.createElement('div');
        topRow.className = 'news-item-top';

        const small = document.createElement('small');
        small.textContent = item.tag;

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'news-delete';
        delBtn.title = 'Hapus info ini';
        delBtn.textContent = '×';
        delBtn.onclick = () => {
            newsItems = newsItems.filter(n => n.id !== item.id);
            saveNews();
            renderNews();
        };

        topRow.appendChild(small);
        topRow.appendChild(delBtn);

        const h4 = document.createElement('h4');
        if (item.url) {
            const link = document.createElement('a');
            link.href = item.url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = `${item.title} ↗`;
            h4.appendChild(link);
        } else {
            h4.textContent = item.title;
        }

        const p = document.createElement('p');
        p.textContent = item.desc;

        div.appendChild(topRow);
        div.appendChild(h4);
        div.appendChild(p);
        feedEl.appendChild(div);
    });
}

document.getElementById('addNewsBtn').addEventListener('click', () => {
    const title = prompt('Masukkan judul info / situs real-time:');
    if (!title || !title.trim()) return;
    const desc = prompt('Masukkan ringkasan singkatnya:') || '';
    const url = prompt('Masukkan tautan situs (opsional, contoh: https://...):') || '';
    newsItems.unshift({
        id: Date.now(),
        tag: 'Info Kustom',
        title: title.trim(),
        desc: desc.trim(),
        url: url.trim()
    });
    saveNews();
    renderNews();
});

document.getElementById('refreshLiveNewsBtn').addEventListener('click', () => {
    loadLiveBmkgFeed();
    loadWeather();
});

// --- INISIALISASI SAAT HALAMAN DIBUKA ---
importSharedNoteFromUrl();
renderGreeting();
updateLiveClock();
setInterval(updateLiveClock, 1000);
renderCategoryOptions(notes[0]?.tag || categories[0] || 'Kuliah');
if (notes.length > 0) selectNote(activeNoteId || notes[0].id);
renderTodos();
checkTodoDeadlines();
setInterval(checkTodoDeadlines, 30000);
syncTimerLabelsAndInputs();
updateTimerDisplay();
syncAudioButtons();
loadLiveBmkgFeed();
renderNews();
loadWeather();
updateStorageIndicator();