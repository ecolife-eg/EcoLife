// محرك EcoLife الموحد: الأثر البيئي، معادل الأشجار، وزر ورشة التدوير داخل صفحات الأرقام (1-7) فقط
const EcoTracker = {
  syncImpactUI() {
    const pts = parseInt(localStorage.getItem("ECOLIFE_POINTS") || "0", 10);

    // تحديث رصيد النقاط الخضراء
    ["userPoints", "totalPoints", "greenPoints", "pointsDisplay"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = pts;
    });

    // جمع الكربون الحقيقي من الأقسام الستة وتحديث عدد مرات الاستخدام
    const sections = [
      { cntId: "cntDoc", co2Id: "co2Doc", cntKey: "ECOLIFE_CNT_DOC", co2Key: "ECOLIFE_CO2_DOC" },
      { cntId: "cntGuide", co2Id: "co2Guide", cntKey: "ECOLIFE_CNT_GUIDE", co2Key: "ECOLIFE_CO2_GUIDE" },
      { cntId: "cntPlastic", co2Id: "co2Plastic", cntKey: "ECOLIFE_CNT_PLASTIC", co2Key: "ECOLIFE_CO2_PLASTIC" },
      { cntId: "cntFood", co2Id: "co2Food", cntKey: "ECOLIFE_CNT_FOOD", co2Key: "ECOLIFE_CO2_FOOD" },
      { cntId: "cntCraft", co2Id: "co2Craft", cntKey: "ECOLIFE_CNT_CRAFT", co2Key: "ECOLIFE_CO2_CRAFT" },
      { cntId: "cntWater", co2Id: "co2Water", cntKey: "ECOLIFE_CNT_WATER", co2Key: "ECOLIFE_CO2_WATER" }
    ];

    let totalSum = 0;
    sections.forEach(s => {
      const c = parseInt(localStorage.getItem(s.cntKey) || "0", 10);
      const m = parseFloat(localStorage.getItem(s.co2Key) || "0");
      totalSum += m;

      const cEl = document.getElementById(s.cntId);
      const mEl = document.getElementById(s.co2Id);
      if (cEl) cEl.textContent = c;
      if (mEl) mEl.textContent = m.toFixed(4) + " كجم";
    });

    localStorage.setItem("ECOLIFE_REAL_CO2", totalSum.toFixed(4));

    // تحديث الإجمالي الكبير في أسفل قائمة الأثر البيئي + معادل الأشجار
    const trees = (totalSum / 21.77).toFixed(3);
    document.querySelectorAll("div, span, h1, h2, h3, p").forEach(el => {
      if (el.children.length === 0) {
        const txt = el.textContent.trim();
        if (txt.endsWith("كجم") && (txt.includes("0.0000") || el.id === "totalCo2" || el.id === "savedCo2")) {
          el.textContent = totalSum.toFixed(4) + " كجم";
        }
        if (txt.includes("يعادل:") || txt.includes("لم يتم توفير انبعاثات كربون بعد")) {
          if (totalSum > 0) {
            el.textContent = `🌳 يعادل زراعة ${trees} شجرة في الطبيعة!`;
          } else {
            el.textContent = `🌳 يعادل: 0 شجرة (ابدأ باستخدام الأقسام لتوفير الكربون)`;
          }
        }
      }
    });
  },

  recordActivity(cntKey, co2Key, co2Amount) {
    const oldPts = parseInt(localStorage.getItem("ECOLIFE_POINTS") || "0", 10);
    localStorage.setItem("ECOLIFE_POINTS", oldPts + 1);

    const oldCnt = parseInt(localStorage.getItem(cntKey) || "0", 10);
    localStorage.setItem(cntKey, oldCnt + 1);

    const oldSecCo2 = parseFloat(localStorage.getItem(co2Key) || "0");
    localStorage.setItem(co2Key, (oldSecCo2 + co2Amount).toFixed(4));

    this.syncImpactUI();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  EcoTracker.syncImpactUI();

  const path = window.location.pathname.toLowerCase();

  // 1. إظهار زر ورشة التدوير الإبداعي فقط داخل صفحات الأرقام (1 إلى 7) وليس في شاشة فحص البلاستيك الرئيسية
  const isNumberPage = /plastic[-_]?[1-7]\.html/.test(path);
  if (isNumberPage && !document.getElementById("goToCraftBtn")) {
    const btn = document.createElement("a");
    btn.id = "goToCraftBtn";
    btn.href = "plastic-choice.html";
    btn.textContent = "♻️ الانتقال إلى ورشة التدوير الإبداعي";
    btn.style.cssText = "display:block; width:fit-content; margin:22px auto; background:linear-gradient(135deg,#1b5e20,#2e7d32); color:#fff; padding:13px 26px; border-radius:14px; font-family:'Cairo',sans-serif; font-weight:800; font-size:15px; text-decoration:none; box-shadow:0 6px 18px rgba(0,0,0,0.2); text-align:center;";
    document.body.appendChild(btn);
  }

  // 2. تسجيل الاستخدام تلقائياً عند دخول صفحة رقم البلاستيك (1 إلى 7)
  if (isNumberPage) {
    EcoTracker.recordActivity("ECOLIFE_CNT_PLASTIC", "ECOLIFE_CO2_PLASTIC", 0.0825);
  }

  // 3. ربط باقي الأقسام لزيادة عداد الاستخدام والكربون
  let secCfg = null;
  if (path.includes("plant-doctor") || path.includes("plant-camera")) {
    secCfg = { cnt: "ECOLIFE_CNT_DOC", co2: "ECOLIFE_CO2_DOC", val: 0.0450 };
  } else if (path.includes("planting")) {
    secCfg = { cnt: "ECOLIFE_CNT_GUIDE", co2: "ECOLIFE_CO2_GUIDE", val: 0.0625 };
  } else if (path.includes("craft") || path.includes("recycle") || path.includes("diy")) {
    secCfg = { cnt: "ECOLIFE_CNT_CRAFT", co2: "ECOLIFE_CO2_CRAFT", val: 0.1500 };
  } else if (path.includes("water")) {
    secCfg = { cnt: "ECOLIFE_CNT_WATER", co2: "ECOLIFE_CO2_WATER", val: 0.0500 };
  }

  if (secCfg) {
    document.querySelectorAll("button, .btn").forEach(btn => {
      const txt = btn.textContent.trim();
      if (txt.includes("رجوع") || txt.includes("الرئيسية") || txt.includes("خروج") || txt.includes("الانتقال")) return;
      btn.addEventListener("click", () => {
        EcoTracker.recordActivity(secCfg.cnt, secCfg.co2, secCfg.val);
      });
    });
  }
});
