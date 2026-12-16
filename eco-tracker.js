// محرك EcoLife الشامل: النقاط الخضراء، الأثر البيئي، معادل الأشجار، والنصيحة اليومية
const EcoTracker = {
  // 1. تحديث الأرقام في الصفحة الرئيسية وقائمة الأثر البيئي
  syncImpactUI() {
    const pts = parseInt(localStorage.getItem("ECOLIFE_POINTS") || "0", 10);
    const totalCo2 = parseFloat(localStorage.getItem("ECOLIFE_REAL_CO2") || "0");

    // تحديث رصيد النقاط الخضراء
    ["userPoints", "totalPoints", "greenPoints", "pointsDisplay"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = pts;
    });

    // تحديث إجمالي انبعاثات الكربون الموفرة
    ["totalCo2", "savedCo2", "co2Display"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = totalCo2.toFixed(4);
    });

    // تحديث الأقسام الستة في قائمة الأثر البيئي (عدد الاستخدامات + الكربون)
    const sections = [
      { cntId: "cntDoc", co2Id: "co2Doc", cntKey: "ECOLIFE_CNT_DOC", co2Key: "ECOLIFE_CO2_DOC" },
      { cntId: "cntGuide", co2Id: "co2Guide", cntKey: "ECOLIFE_CNT_GUIDE", co2Key: "ECOLIFE_CO2_GUIDE" },
      { cntId: "cntPlastic", co2Id: "co2Plastic", cntKey: "ECOLIFE_CNT_PLASTIC", co2Key: "ECOLIFE_CO2_PLASTIC" },
      { cntId: "cntFood", co2Id: "co2Food", cntKey: "ECOLIFE_CNT_FOOD", co2Key: "ECOLIFE_CO2_FOOD" },
      { cntId: "cntCraft", co2Id: "co2Craft", cntKey: "ECOLIFE_CNT_CRAFT", co2Key: "ECOLIFE_CO2_CRAFT" },
      { cntId: "cntWater", co2Id: "co2Water", cntKey: "ECOLIFE_CNT_WATER", co2Key: "ECOLIFE_CO2_WATER" }
    ];

    sections.forEach(s => {
      const c = parseInt(localStorage.getItem(s.cntKey) || "0", 10);
      const m = parseFloat(localStorage.getItem(s.co2Key) || "0");
      const cEl = document.getElementById(s.cntId);
      const mEl = document.getElementById(s.co2Id);
      if (cEl) cEl.textContent = c;
      if (mEl) mEl.textContent = m.toFixed(4) + " كجم";
    });

    // حساب وعرض معادل الأشجار في أسفل إجمالي انبعاثات الكربون (الشجرة الواحدة تمتص 21.77 كجم سنوياً)
    const treesSaved = (totalCo2 / 21.77).toFixed(3);
    const totalBox = document.getElementById("totalCo2") || document.getElementById("savedCo2");
    if (totalBox && totalBox.parentElement) {
      let treeBadge = document.getElementById("eco-trees-equivalent");
      if (!treeBadge) {
        treeBadge = document.createElement("div");
        treeBadge.id = "eco-trees-equivalent";
        treeBadge.style.cssText = "margin-top:8px; padding:8px 12px; background:#e8f5e9; color:#1b5e20; border-radius:10px; font-weight:800; font-size:13px; border:1px solid #a5d6a7; text-align:center;";
        totalBox.parentElement.appendChild(treeBadge);
      }
      treeBadge.textContent = `🌳 إجمالي ما وفّرته يعادل زراعة ${treesSaved} شجرة!`;
    }
  },

  // 2. تسجيل نشاط جديد لأي قسم (+1 نقطة خضراء + CO2)
  recordActivity(cntKey, co2Key, co2Amount) {
    const oldPts = parseInt(localStorage.getItem("ECOLIFE_POINTS") || "0", 10);
    localStorage.setItem("ECOLIFE_POINTS", oldPts + 1);

    const oldTotalCo2 = parseFloat(localStorage.getItem("ECOLIFE_REAL_CO2") || "0");
    localStorage.setItem("ECOLIFE_REAL_CO2", (oldTotalCo2 + co2Amount).toFixed(4));

    const oldCnt = parseInt(localStorage.getItem(cntKey) || "0", 10);
    localStorage.setItem(cntKey, oldCnt + 1);

    const oldSecCo2 = parseFloat(localStorage.getItem(co2Key) || "0");
    localStorage.setItem(co2Key, (oldSecCo2 + co2Amount).toFixed(4));

    this.syncImpactUI();
  },

  // 3. إخفاء شارات (+1 نقطة خضراء) وأرقام التوفير الثابتة بجانب الكروت
  cleanStaticBadges() {
    document.querySelectorAll("span, small, div, p").forEach(el => {
      if (el.children.length === 0) {
        const t = el.textContent.trim();
        if (
          /^\+\s*1\s*نقطة/.test(t) ||
          t.includes("نقطة خضراء") ||
          t.includes("/ مرة") ||
          t.includes("0.0450") ||
          t.includes("0.0625") ||
          t.includes("0.0825")
        ) {
          el.style.display = "none";
        }
      }
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  // التأكد من بدء النصيحة اليومية من رقم 1 عند تسجيل الدخول الجديد
  if (!localStorage.getItem("ECOLIFE_TIP_START_TIME")) {
    localStorage.setItem("ECOLIFE_TIP_START_TIME", Date.now().toString());
    localStorage.setItem("ECOLIFE_CURRENT_TIP_INDEX", "0");
  }

  EcoTracker.syncImpactUI();
  EcoTracker.cleanStaticBadges();

  // ربط الأقسام الخمسة الأخرى تلقائياً لزيادة النقاط والكربون عند استخدامها
  const path = window.location.pathname.toLowerCase();
  let secCfg = null;

  if (path.includes("plant-doctor") || path.includes("plant-camera")) {
    secCfg = { cnt: "ECOLIFE_CNT_DOC", co2: "ECOLIFE_CO2_DOC", val: 0.0450 };
  } else if (path.includes("planting")) {
    secCfg = { cnt: "ECOLIFE_CNT_GUIDE", co2: "ECOLIFE_CO2_GUIDE", val: 0.0625 };
  } else if (path.includes("plastic")) {
    secCfg = { cnt: "ECOLIFE_CNT_PLASTIC", co2: "ECOLIFE_CO2_PLASTIC", val: 0.0825 };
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

  // إضافة زر الانتقال إلى ورشة التدوير الإبداعي في صفحات فحص البلاستيك
  if (path.includes("plastic") && !document.getElementById("goToCraftBtn")) {
    const btn = document.createElement("a");
    btn.id = "goToCraftBtn";
    btn.href = "plastic-choice.html";
    btn.textContent = "♻️ الانتقال إلى ورشة التدوير الإبداعي";
    btn.style.cssText = "display:block; width:fit-content; margin:20px auto; background:linear-gradient(135deg,#1b5e20,#2e7d32); color:#fff; padding:13px 24px; border-radius:14px; font-family:'Cairo',sans-serif; font-weight:800; font-size:15px; text-decoration:none; box-shadow:0 6px 18px rgba(0,0,0,0.2); text-align:center;";
    document.body.appendChild(btn);
  }
});
