
// رابط واجهة برمجة التطبيقات لجلب القرآن الكريم (رواية حفص - الرسم العثماني)
const API_BASE = "https://alquran.cloud";

// حالة التطبيق
let currentSurah = 1; // سورة الفاتحة كبداية
let currentAyahIndex = 0;
let ayahsData = [];
let isHidden = false;

// عناصر الواجهة
const appContainer = document.getElementById("root") || document.body;

// تهيئة واجهة التطبيق عند التحميل
document.addEventListener("DOMContentLoaded", () => {
    renderLayout();
    loadSurahList();
    loadSurah(currentSurah);
});

// بناء الهيكل الأساسي للواجهة
function renderLayout() {
    appContainer.innerHTML = `
        <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, sans-serif; max-width: 600px; margin: 0 auto; padding: 15px; background: #f8f9fa; min-height: 100vh; color: #212529;">
            <header style="text-align: center; background: #198754; color: white; padding: 15px; border-radius: 12px; margin-bottom: 20px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
                <h2 style="margin: 0; font-size: 1.4rem;">محفوظ القرآن الذكي</h2>
                <p style="margin: 5px 0 0; font-size: 0.9rem; opacity: 0.9;">مراجعة واختبار الحفظ</p>
            </header>

            <!-- اختيار السورة -->
            <div style="margin-bottom: 15px;">
                <label for="surahSelect" style="display: block; margin-bottom: 5px; font-weight: bold;">اختر السورة:</label>
                <select id="surahSelect" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid #ced4da; font-size: 1rem; background: white;">
                    <option value="1">جاري تحميل السور...</option>
                </select>
            </div>

            <!-- بطاقة عرض الآية -->
            <div id="ayahCard" style="background: white; padding: 25px 20px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); text-align: center; min-height: 180px; display: flex; flex-direction: column; justify-content: center; margin-bottom: 20px; border: 1px solid #e9ecef;">
                <div id="ayahNumber" style="color: #198754; font-weight: bold; margin-bottom: 10px; font-size: 0.95rem;">الآية 1</div>
                <p id="ayahText" style="font-size: 1.6rem; line-height: 2.2; margin: 0; font-weight: 500; transition: filter 0.3s ease;">
                    جاري تحميل الآيات...
                </p>
            </div>

            <!-- أزرار التحكم بالحفظ -->
            <div style="display: flex; gap: 10px; margin-bottom: 15px;">
                <button id="toggleHideBtn" style="flex: 1; padding: 12px; border: none; border-radius: 8px; background: #ffc107; color: #000; font-weight: bold; font-size: 1rem; cursor: pointer;">
                    👁️ إخفاء / إظهار النص
                </button>
            </div>

            <!-- أزرار التنقل بين الآيات -->
            <div style="display: flex; justify-content: space-between; gap: 10px;">
                <button id="prevBtn" style="flex: 1; padding: 12px; border: none; border-radius: 8px; background: #6c757d; color: white; font-size: 1rem; cursor: pointer;">
                    ⬅️ الآية السابقة
                </button>
                <button id="nextBtn" style="flex: 1; padding: 12px; border: none; border-radius: 8px; background: #198754; color: white; font-size: 1rem; cursor: pointer;">
                    الآية التالية ➡️
                </button>
            </div>
        </div>
    `;

    // ربط الأحداث بالأزرار
    document.getElementById("surahSelect").addEventListener("change", (e) => {
        loadSurah(e.target.value);
    });

    document.getElementById("toggleHideBtn").addEventListener("click", toggleAyahVisibility);
    document.getElementById("prevBtn").addEventListener("click", prevAyah);
    document.getElementById("nextBtn").addEventListener("click", nextAyah);
}

// جلب قائمة السور
async function loadSurahList() {
    try {
        const response = await fetch(`${API_BASE}/surah`);
        const data = await response.json();
        const select = document.getElementById("surahSelect");
        select.innerHTML = data.data.map(surah => 
            `<option value="${surah.number}">${surah.number}. ${surah.name} (${surah.numberOfAyahs} آية)</option>`
        ).join("");
    } catch (error) {
        console.error("خطأ في جلب قائمة السور:", error);
    }
}

// جلب آيات السورة المختارة
async function loadSurah(surahNumber) {
    const ayahTextEl = document.getElementById("ayahText");
    ayahTextEl.textContent = "جاري التحميل...";
    ayahTextEl.style.filter = "none";
    isHidden = false;

    try {
        const response = await fetch(`${API_BASE}/surah/${surahNumber}/quran-uthmani`);
        const data = await response.json();
        ayahsData = data.data.ayahs;
        currentAyahIndex = 0;
        displayCurrentAyah();
    } catch (error) {
        ayahTextEl.textContent = "تعذر الاتصال بالإنترنت. يرجى المحاولة مرة أخرى.";
    }
}

// عرض الآية الحالية
function displayCurrentAyah() {
    if (!ayahsData.length) return;
    const ayah = ayahsData[currentAyahIndex];
    document.getElementById("ayahNumber").textContent = `الآية ${ayah.numberInSurah} من ${ayahsData.length}`;
    const ayahTextEl = document.getElementById("ayahText");
    ayahTextEl.textContent = ayah.text;
    ayahTextEl.style.filter = isHidden ? "blur(8px)" : "none";
}

// إخفاء أو إظهار نص الآية لاختبار الحفظ
function toggleAyahVisibility() {
    isHidden = !isHidden;
    const ayahTextEl = document.getElementById("ayahText");
    ayahTextEl.style.filter = isHidden ? "blur(8px)" : "none";
}

// الانتقال للآية التالية
function nextAyah() {
    if (currentAyahIndex < ayahsData.length - 1) {
        currentAyahIndex++;
        displayCurrentAyah();
    }
}

// العودة للآية السابقة
function prevAyah() {
    if (currentAyahIndex > 0) {
        currentAyahIndex--;
        displayCurrentAyah();
    }
}
