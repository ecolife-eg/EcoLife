const EcoSystem = {
  // 1. إدارة الحسابات المستقلة لكل مستخدم
  getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem("ECOLIFE_SESSION") || "null");
    } catch {
      return null;
    }
  },

  getPrefix() {
    const user = this.getCurrentUser();
    const email = user && user.email ? user.email.trim().toLowerCase() : "guest";
    return `ECO_${email}_`;
  },

  getVal(key, def = "0") {
    return localStorage.getItem(this.getPrefix() + key) ?? def;
  },

  setVal(key, val) {
    localStorage.setItem(this.getPrefix() + key, val);
  },

  // 2. التحقق من مرور 48 ساعة لتجديد عداد توفير الكربون مع بقاء النقاط الخضراء محفوظة
  check48HourCarbonReset() {
    const user = this.getCurrentUser();
    if (!user) return;

    const now = Date.now();
    const hours48 = 48 * 60 * 60 * 1000;
    const startTime = parseInt(this.getVal("CO2_TIMER", "0"), 10);

    if (!startTime) {
      this.setVal("CO2_TIMER", now.toString());
    } else if (now - startTime >= hours48) {
      ["DOCTOR", "GUIDE", "PLASTIC", "FOOD", "UPCYCLE", "WATER"].forEach(m => {
        this.setVal("CNT_" + m, "0");
        this.setVal("CO2_" + m, "0");
      });
      this.setVal("CO2_TIMER", now.toString());
      this.setVal("SEC_SIG", "");
    }
  },

  // 3. تسجيل نشاط جديد (+1 نقطة خضراء دائماً + كربون الخيار المختار + زيادة استخدام القسم)
  recordSectionActivity(sectionCode, exactCo2, sectionArabicName) {
    this.check48HourCarbonReset();

    const oldPts = parseInt(this.getVal("POINTS", "0"), 10);
    const newPts = oldPts + 1;
    this.setVal("POINTS", newPts);

    const oldCnt = parseInt(this.getVal("CNT_" + sectionCode, "0"), 10);
    this.setVal("CNT_" + sectionCode, oldCnt + 1);

    const oldCo2 = parseFloat(this.getVal("CO2_" + sectionCode, "0"));
    this.setVal("CO2_" + sectionCode, (oldCo2 + exactCo2).toFixed(4));

    if (newPts === 201 || newPts === 501) {
      localStorage.setItem("ECOLIFE_CELEBRATE", newPts === 501 ? "120" : "70");
    }

    this.playEcoChime();
    this.showToast(`✅ زاد رصيد نقاطك الخضراء (+1 نقطة) ووفّرت ${exactCo2.toFixed(4)} كجم من انبعاثات CO₂`);
  },

  // 4. نغمة صوتية هادئة ومبهجة بدون ملفات خارجية
  playEcoChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {}
  },

  // 5. رسالة التأكيد الخضراء أسفل الشاشة
  showToast(text) {
    document.querySelectorAll(".eco-toast-msg").forEach(t => t.remove());
    const toast = document.createElement("div");
    toast.className = "eco-toast-msg";
    toast.textContent = text;
    toast.style.cssText = "position:fixed; bottom:22px; left:50%; transform:translateX(-50%); background:#1b5e20; color:#fff; padding:13px 22px; border-radius:30px; font-weight:800; font-size:13.5px; border:2px solid #81c784; z-index:99999; box-shadow:0 8px 25px rgba(0,0,0,0.35); text-align:center; font-family:'Cairo',sans-serif;";
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
  }
};

// =========================================================
// محرك الوضع الليلي الشامل (Global Dark Mode Engine)
// =========================================================
(function initGlobalDarkMode() {
  const darkCSS = `
    html.dark-mode, body.dark-mode {
      background: linear-gradient(160deg, #06140a 0%, #0b2413 55%, #10321b 100%) !important;
      color: #e8f5e9 !important;
      min-height: 100vh !important;
    }
    body.dark-mode .hero-card,
    body.dark-mode .module-card,
    body.dark-mode .step-card,
    body.dark-mode .step-box,
    body.dark-mode .box,
    body.dark-mode .card,
    body.dark-mode .guide-card,
    body.dark-mode .selector-card,
    body.dark-mode .choice-card,
    body.dark-mode .cats-card,
    body.dark-mode .faq-item,
    body.dark-mode .ai-report,
    body.dark-mode .plan-card,
    body.dark-mode .recipe-card,
    body.dark-mode .project-card,
    body.dark-mode .result-card,
    body.dark-mode .status-box,
    body.dark-mode .modal-box,
    body.dark-mode .side-drawer,
    body.dark-mode .care-table {
      background: #0e2916 !important;
      color: #e8f5e9 !important;
      border-color: #2e7d32 !important;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45) !important;
    }
    body.dark-mode .item-btn,
    body.dark-mode .mode-btn,
    body.dark-mode .season-btn,
    body.dark-mode .plant-btn,
    body.dark-mode .sym-item,
    body.dark-mode .place-btn,
    body.dark-mode .opt-btn,
    body.dark-mode .cat-btn,
    body.dark-mode .num-link,
    body.dark-mode .info,
    body.dark-mode .info-box,
    body.dark-mode .r-block,
    body.dark-mode .p-block,
    body.dark-mode .sec-box,
    body.dark-mode .sci-card-mod,
    body.dark-mode .ranks-guide,
    body.dark-mode .faq-a,
    body.dark-mode .search-box,
    body.dark-mode input,
    body.dark-mode select,
    body.dark-mode textarea,
    body.dark-mode .guide-steps li,
    body.dark-mode .care-table td,
    body.dark-mode #accountInfo {
      background: #143820 !important;
      color: #e8f5e9 !important;
      border-color: #2e7d32 !important;
    }
    body.dark-mode .side-drawer .sci-card-mod:last-child {
      background: linear-gradient(135deg, #1b5e20, #2e7d32) !important;
      border-color: #81c784 !important;
    }
    body.dark-mode h1,
    body.dark-mode h2,
    body.dark-mode h3,
    body.dark-mode h4,
    body.dark-mode .step-title,
    body.dark-mode .selector-title,
    body.dark-mode .cats-title,
    body.dark-mode .faq-q,
    body.dark-mode .sec-title,
    body.dark-mode .phase-title,
    body.dark-mode .drawer-title,
    body.dark-mode .section-title,
    body.dark-mode .ranks-guide-title,
    body.dark-mode .mod-title,
    body.dark-mode .choice-info h2,
    body.dark-mode .guide-header h2,
    body.dark-mode .links a {
      color: #a5d6a7 !important;
    }
    body.dark-mode p,
    body.dark-mode span,
    body.dark-mode li,
    body.dark-mode td,
    body.dark-mode label,
    body.dark-mode strong,
    body.dark-mode b,
    body.dark-mode .mod-desc,
    body.dark-mode .choice-info p,
    body.dark-mode .step-sub {
      color: #e8f5e9 !important;
    }
    body.dark-mode .opt-btn.active,
    body.dark-mode .opt-btn.selected,
    body.dark-mode .item-btn.active,
    body.dark-mode .mode-btn.active,
    body.dark-mode .season-btn.active,
    body.dark-mode .plant-btn.active,
    body.dark-mode .sym-item.active,
    body.dark-mode .place-btn.active,
    body.dark-mode .cat-btn.active {
      background: linear-gradient(135deg, #2e7d32, #43a047) !important;
      color: #ffffff !important;
      border-color: #81c784 !important;
    }
    body.dark-mode .mod-icon,
    body.dark-mode .mod-pts,
    body.dark-mode .sym-num,
    body.dark-mode .triangle-icon,
    body.dark-mode .btn-close-drawer {
      background: #1b4d2a !important;
      color: #a5d6a7 !important;
    }
    body.dark-mode .progress-track {
      background: #07190c !important;
      border-color: #2e7d32 !important;
    }
  `;

  function applyThemeNow() {
    const isDark = localStorage.getItem("ECOLIFE_DARK_MODE") === "true";
    let styleTag = document.getElementById("ecolifeGlobalDarkCSS");

    if (!styleTag && document.head) {
      styleTag = document.createElement("style");
      styleTag.id = "ecolifeGlobalDarkCSS";
      styleTag.textContent = darkCSS;
      document.head.appendChild(styleTag);
    }

    if (isDark) {
      document.documentElement.classList.add("dark-mode");
      if (document.body) document.body.classList.add("dark-mode");
    } else {
      document.documentElement.classList.remove("dark-mode");
      if (document.body) document.body.classList.remove("dark-mode");
    }

    const themeBtn = document.getElementById("themeBtn");
    if (themeBtn) {
      themeBtn.textContent = isDark ? "☀️ نهاري" : "🌙 ليلي";
    }
  }

  applyThemeNow();
  document.addEventListener("DOMContentLoaded", applyThemeNow);
  document.addEventListener("click", (e) => {
    if (e.target && e.target.id === "themeBtn") {
      setTimeout(applyThemeNow, 10);
    }
  });
  window.addEventListener("storage", (e) => {
    if (e.key === "ECOLIFE_DARK_MODE") applyThemeNow();
  });
})();

// =========================================================
// 🛡️ درع الحماية الشامل ضد الاختراق والتلاعب والجليتشات
// =========================================================
(function initSecurityShield() {
  const SECRET_SALT = "ECOLIFE_SHIELD_2026_#99X";

  // 1. منع فتح أي صفحة داخلية بدون جلسة دخول صالحة
  const page = window.location.pathname.split("/").pop().toLowerCase();
  const publicPages = ["", "index.html", "signup.html", "forgot.html"];
  if (!publicPages.includes(page) && !localStorage.getItem("ECOLIFE_SESSION")) {
    window.location.replace("index.html");
    return;
  }

  // 2. بصمة تشفير للتحقق من سلامة النقاط والكربون ضد التعديل اليدوي في المتصفح
  function generateSignature(pts, co2) {
    const raw = `${SECRET_SALT}|${pts}|${co2}`;
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
      hash = ((hash << 5) - hash) + raw.charCodeAt(i);
      hash |= 0;
    }
    return hash.toString(16);
  }

  function verifyIntegrity() {
    if (!EcoSystem.getCurrentUser()) return;
    const pts = EcoSystem.getVal("POINTS", "0");
    let totalCo2 = 0;
    ["DOCTOR", "GUIDE", "PLASTIC", "FOOD", "UPCYCLE", "WATER"].forEach(m => {
      totalCo2 += parseFloat(EcoSystem.getVal("CO2_" + m, "0"));
    });
const currentCo2Str = totalCo2.toFixed(4);
const savedSig = EcoSystem.getVal("SEC_SIG", "");
// إذا تم تصفير النقاط والكربون من زر إعادة ضبط المصنع، نحدّث البصمة تلقائياً بدون إنذار
if (parseInt(pts, 10) === 0 && totalCo2 === 0) {
EcoSystem.setVal("SEC_SIG", generateSignature("0", "0.0000"));
return;
}
if (savedSig === "") {
EcoSystem.setVal("SEC_SIG", generateSignature(pts, currentCo2Str));
return;
}
if (savedSig !== generateSignature(pts, currentCo2Str)) {
EcoSystem.setVal("POINTS", "0");
["DOCTOR", "GUIDE", "PLASTIC", "FOOD", "UPCYCLE", "WATER"].forEach(m => {
EcoSystem.setVal("CNT_" + m, "0");
EcoSystem.setVal("CO2_" + m, "0");
});
EcoSystem.setVal("SEC_SIG", generateSignature("0", "0.0000"));
alert("⚠️ تنبيه أمني: تم اكتشاف تعديل غير مصرح به في البيانات، وتمت استعادة القيم الآمنة!");
location.reload();
}
}
// 3. منع جليتش الضغط السريع المتكرر (Cooldown 2.5 ثانية) وتحديث البصمة الأمنية
let lastActionTimestamp = 0;
const originalRecord = EcoSystem.recordSectionActivity.bind(EcoSystem);
EcoSystem.recordSectionActivity = function (sectionCode, exactCo2, sectionArabicName) {
const now = Date.now();
if (now - lastActionTimestamp < 2500) {
return;
}
lastActionTimestamp = now;
const safeCo2 = Math.max(0, Math.min(5.0, parseFloat(exactCo2) || 0));
originalRecord(sectionCode, safeCo2, sectionArabicName);
const newPts = EcoSystem.getVal("POINTS", "0");
let newTotalCo2 = 0;
["DOCTOR", "GUIDE", "PLASTIC", "FOOD", "UPCYCLE", "WATER"].forEach(m => {
newTotalCo2 += parseFloat(EcoSystem.getVal("CO2_" + m, "0"));
});
EcoSystem.setVal("SEC_SIG", generateSignature(newPts, newTotalCo2.toFixed(4)));
};
document.addEventListener("DOMContentLoaded", verifyIntegrity);
setInterval(verifyIntegrity, 3000);
})();