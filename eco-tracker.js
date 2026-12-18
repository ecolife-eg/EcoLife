// محرك EcoLife الموحد: تجميع الأقسام الستة + تحديث إجمالي الكربون ومعادل الأشجار لحظياً
const EcoTracker = {
  syncImpactUI() {
    const pts = parseInt(localStorage.getItem("ECOLIFE_POINTS") || "0", 10);

    // 1. تحديث رصيد النقاط الخضراء
    ["userPoints", "totalPoints", "greenPoints", "pointsDisplay"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = pts;
    });

    // 2. تعريف الأقسام الستة ومفاتيح التخزين الخاصة بها
    const sections = [
      { cntId: "cntDoc", co2Id: "co2Doc", cntKey: "ECOLIFE_CNT_DOC", co2Key: "ECOLIFE_CO2_DOC" },
      { cntId: "cntGuide", co2Id: "co2Guide", cntKey: "ECOLIFE_CNT_GUIDE", co2Key: "ECOLIFE_CO2_GUIDE" },
      { cntId: "cntPlastic", co2Id: "co2Plastic", cntKey: "ECOLIFE_CNT_PLASTIC", co2Key: "ECOLIFE_CO2_PLASTIC" },
      { cntId: "cntFood", co2Id: "co2Food", cntKey: "ECOLIFE_CNT_FOOD", co2Key: "ECOLIFE_CO2_FOOD" },
      { cntId: "cntCraft", co2Id: "co2Craft", cntKey: "ECOLIFE_CNT_CRAFT", co2Key: "ECOLIFE_CO2_CRAFT" },
      { cntId: "cntWater", co2Id: "co2Water", cntKey: "ECOLIFE_CNT_WATER", co2Key: "ECOLIFE_CO2_WATER" }
    ];

    // 3. جمع الكربون الحقيقي من الأقسام الستة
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

    // 4. تحديث خانة "إجمالي توفير انبعاثات الكربون" بالرقم المجمع الفعلي
    const totalIds = ["totalCo2", "savedCo2", "grandTotalCo2"];
    let updatedTotal = false;

    totalIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = totalSum.toFixed(4) + " كجم";
        updatedTotal = true;
      }
    });

    // بحث ذكي احتياطي إذا لم يكن للعنصر ID محدد (يستهدف العنصر الذي يلي جملة إجمالي توفير انبعاثات الكربون)
    if (!updatedTotal) {
      document.querySelectorAll("div, span, h1, h2, h3, p").forEach(el => {
        if (el.children.length === 0) {
          const txt = el.textContent.trim();
          // تجاهل أرقام الأقسام الفردية وتحديث خانة الإجمالي فقط
          if (
            txt.endsWith("كجم") &&
            !txt.includes("/") &&
            !["co2Doc", "co2Guide", "co2Plastic", "co2Food", "co2Craft", "co2Water"].includes(el.id)
          ) {
            el.textContent = totalSum.toFixed(4) + " كجم";
          }
        }
      });
    }

    // 5. تحديث معادل الأشجار الديناميكي أسفل الإجمالي بناءً على المجموع الفعلي
    const treeText = this.getDynamicTreeEquivalent(totalSum);
    document.querySelectorAll("div, span, h1, h2, h3, p").forEach(el => {
      if (el.children.length === 0) {
        const txt = el.textContent.trim();
        if (txt.includes("يعادل:") || txt.includes("يعادل زراعة") || txt.includes("لم يتم توفير انبعاثات كربون بعد") || txt.includes("مستوى (")) {
          el.textContent = treeText;
        }
      }
    });
  },

  // دالة حساب معادل الأشجار بدقة من إجمالي الكربون المجمع
  getDynamicTreeEquivalent(totalCo2) {
    if (!totalCo2 || totalCo2 <= 0) {
      return "🌳 يعادل: 0 شجرة (ابدأ باستخدام الأقسام لتوفير الكربون)";
    }

    // حساب عدد الأشجار الكاملة (الشجرة الناضجة تمتص 21.77 كجم سنوياً)
    const annualTrees = (totalCo2 / 21.77).toFixed(4);
    
    // حساب المعادل اليومي الفوري (شتلات النعناع / الشجيرات / الأشجار) لتشجيع المستخدم
    const level = Math.min(300, Math.max(1, Math.round(totalCo2 / 0.0150)));
    if (totalCo2 < 0.0600) {
      const mintSeedlings = Math.max(1, Math.round(totalCo2 / 0.0020));
      return `🌱 مستوى (${level}/300): يعادل امتصاص ${mintSeedlings} شتلة نعناع (أو ${annualTrees} شجرة سنوياً)`;
    } else if (totalCo2 < 0.3000) {
      const youngTrees = (totalCo2 / 0.0300).toFixed(1);
      return `🌿 مستوى (${level}/300): يعادل عمل ${youngTrees} شجيرة مثمرة (أو ${annualTrees} شجرة سنوياً)`;
    } else {
      const matureTrees = (totalCo2 / 0.0600).toFixed(1);
      return `🌳 مستوى (${level}/300): يعادل عمل ${matureTrees} شجرة بالغة اليوم (${annualTrees} شجرة سنوياً)`;
    }
  },

  recordActivity(cntKey, co2Key, co2Amount, ptsToAdd = 1) {
    const oldPts = parseInt(localStorage.getItem("ECOLIFE_POINTS") || "0", 10);
    localStorage.setItem("ECOLIFE_POINTS", oldPts + ptsToAdd);

    const oldCnt = parseInt(localStorage.getItem(cntKey) || "0", 10);
    localStorage.setItem(cntKey, oldCnt + 1);

    const oldSecCo2 = parseFloat(localStorage.getItem(co2Key) || "0");
    localStorage.setItem(co2Key, (oldSecCo2 + co2Amount).toFixed(4));

    this.syncImpactUI();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  EcoTracker.syncImpactUI();

  // إعادة تحديث الأرقام فوراً عند الضغط على زر "الأثر البيئي" لفتح النافذة
  document.querySelectorAll("button, a, div").forEach(el => {
    if (el.textContent && el.textContent.includes("الأثر البيئي")) {
      el.addEventListener("click", () => {
        setTimeout(() => EcoTracker.syncImpactUI(), 50);
      });
    }
  });

  const path = window.location.pathname.toLowerCase();

  // 1. زر ورشة التدوير داخل صفحات البلاستيك (1 إلى 7)
  const isNumberPage = /plastic[-_]?[1-7]\.html/.test(path);
  if (isNumberPage && !document.getElementById("goToCraftBtn")) {
    const btn = document.createElement("a");
    btn.id = "goToCraftBtn";
    btn.href = "plastic-choice.html";
    btn.textContent = "♻️ الانتقال إلى ورشة التدوير الإبداعي";
    btn.style.cssText = "display:block; width:fit-content; margin:22px auto; background:linear-gradient(135deg,#1b5e20,#2e7d32); color:#fff; padding:13px 26px; border-radius:14px; font-family:'Cairo',sans-serif; font-weight:800; font-size:15px; text-decoration:none; box-shadow:0 6px 18px rgba(0,0,0,0.2); text-align:center;";
    document.body.appendChild(btn);
  }

  // 2. تسجيل استخدام فاحص البلاستيك تلقائياً
  if (isNumberPage) {
    EcoTracker.recordActivity("ECOLIFE_CNT_PLASTIC", "ECOLIFE_CO2_PLASTIC", 0.0825, 1);
  }

  // 3. ربط باقي الأقسام الخمسة (بما فيها منقذ الطعام + توحيد رقم ورشة التدوير 0.1850)
  let secCfg = null;
  if (path.includes("plant-doctor") || path.includes("plant-camera")) {
    secCfg = { cnt: "ECOLIFE_CNT_DOC", co2: "ECOLIFE_CO2_DOC", val: 0.0450, pts: 1 };
  } else if (path.includes("planting")) {
    secCfg = { cnt: "ECOLIFE_CNT_GUIDE", co2: "ECOLIFE_CO2_GUIDE", val: 0.0625, pts: 1 };
  } else if (path.includes("food")) {
    secCfg = { cnt: "ECOLIFE_CNT_FOOD", co2: "ECOLIFE_CO2_FOOD", val: 0.3400, pts: 1 };
  } else if (path.includes("craft") || path.includes("recycle") || path.includes("diy")) {
    secCfg = { cnt: "ECOLIFE_CNT_CRAFT", co2: "ECOLIFE_CO2_CRAFT", val: 0.1850, pts: 2 };
  } else if (path.includes("water")) {
    secCfg = { cnt: "ECOLIFE_CNT_WATER", co2: "ECOLIFE_CO2_WATER", val: 0.0500, pts: 1 };
  }

  if (secCfg) {
    document.querySelectorAll("button, .btn").forEach(btn => {
      const txt = btn.textContent.trim();
      if (txt.includes("رجوع") || txt.includes("الرئيسية") || txt.includes("خروج") || txt.includes("الانتقال")) return;
      btn.addEventListener("click", () => {
        EcoTracker.recordActivity(secCfg.cnt, secCfg.co2, secCfg.val, secCfg.pts);
      });
    });
  }
});
