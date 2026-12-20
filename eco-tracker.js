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

    // إطلاق احتفال عند الوصول لرتبة صديق للبيئة (201) أو سفير الاستدامة (501)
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
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15); // E5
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
// تفعيل الوضع الليلي الشامل على كافة صفحات وأقسام المنصة
// =========================================================
(function applyGlobalDarkMode() {
  function syncDarkTheme() {
    const isDark = localStorage.getItem("ECOLIFE_DARK_MODE") === "true";
    let styleEl = document.getElementById("globalEcoDarkStyle");

    if (isDark) {
      document.body.classList.add("dark-mode");
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "globalEcoDarkStyle";
        styleEl.textContent = `
          body.dark-mode {
            background: linear-gradient(160deg, #07190c 0%, #0d2b16 55%, #12381e 100%) !important;
            color: #e8f5e9 !important;
          }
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
          body.dark-mode .side-drawer {
            background: #0f2d18 !important;
            color: #e8f5e9 !important;
            border-color: #2e7d32 !important;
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
          body.dark-mode .faq-a,
          body.dark-mode .search-box,
          body.dark-mode input,
          body.dark-mode .guide-steps li {
            background: #143b20 !important;
            color: #e8f5e9 !important;
            border-color: #2e7d32 !important;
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
          body.dark-mode .drawer-title {
            color: #a5d6a7 !important;
          }
          body.dark-mode p,
          body.dark-mode span,
          body.dark-mode li,
          body.dark-mode td,
          body.dark-mode label {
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
          body.dark-mode .care-table td {
            background: #10321b !important;
            border-color: #2e7d32 !important;
          }
          body.dark-mode #accountInfo {
            background: #143b20 !important;
            color: #e8f5e9 !important;
          }
        `;
        document.head.appendChild(styleEl);
      }
    } else {
      document.body.classList.remove("dark-mode");
      if (styleEl) styleEl.remove();
    }
  }

  // تشغيل الفحص فور تحميل الصفحة وعند الضغط على زر الوضع الليلي
  document.addEventListener("DOMContentLoaded", syncDarkTheme);
  document.addEventListener("click", (e) => {
    if (e.target && e.target.id === "themeBtn") {
      setTimeout(syncDarkTheme, 20);
    }
  });
})();
