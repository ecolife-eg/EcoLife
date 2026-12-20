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
// يطبق الوضع الليلي فوراً على جميع عناصر وصفحات المنصة
// =========================================================
(function initGlobalDarkMode() {
  const darkCSS = `
    html.dark-mode, body.dark-mode {
      background: linear-gradient(160deg, #06140a 0%, #0b2413 55%, #10321b 100%) !important;
      color: #e8f5e9 !important;
      min-height: 100vh !important;
    }

    /* تحويل كافة البطاقات والحاويات البيضاء والفاتحة إلى داكنة */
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

    /* تحويل الأزرار الفرعية والصناديق الداخلية إلى أخضر غامق مريح */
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

    /* تنسيق بطاقة إجمالي الكربون داخل الأثر البيئي */
    body.dark-mode .side-drawer .sci-card-mod:last-child {
      background: linear-gradient(135deg, #1b5e20, #2e7d32) !important;
      border-color: #81c784 !important;
    }

    /* تنسيق العناوين والنصوص والروابط */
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

    /* الأزرار النشطة والمحددة */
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

  // تطبيق فوري قبل اكتمال التحميل لمنع أي وميض أبيض
  applyThemeNow();
  document.addEventListener("DOMContentLoaded", applyThemeNow);

  // الاستماع لأي ضغطة على زر الوضع الليلي وتحديث فوري
  document.addEventListener("click", (e) => {
    if (e.target && e.target.id === "themeBtn") {
      setTimeout(applyThemeNow, 10);
    }
  });

  // مزامنة فورية إذا تغير الوضع في أي تبويب أو صفحة أخرى
  window.addEventListener("storage", (e) => {
    if (e.key === "ECOLIFE_DARK_MODE") applyThemeNow();
  });
})();
