const EcoTracker = {
  // 1. حفظ رابط ورشة التدوير الحقيقي تلقائياً من الصفحة الرئيسية لمنع خطأ 404 نهائياً
  detectAndSaveCraftUrl() {
    document.querySelectorAll("a").forEach(a => {
      const txt = a.textContent || "";
      const href = a.getAttribute("href");
      if (txt.includes("ورشة التدوير") && href && !href.includes("plastic") && href !== "#") {
        localStorage.setItem("ECOLIFE_REAL_CRAFT_URL", href);
      }
    });
  },

  // 2. رسم وتحديث الشريط الأخضر الطويل تحت رصيد النقاط الخضراء
  renderGreenProgressBar(pts) {
    let target = 201;
    let prevTarget = 0;
    let nextGoalText = "201 نقطة (صديق للبيئة)";

    if (pts >= 201 && pts < 500) {
      prevTarget = 201;
      target = 500;
      nextGoalText = "500 نقطة (سفير الاستدامة)";
    } else if (pts >= 500) {
      prevTarget = 0;
      target = 500;
      nextGoalText = "وصلت لأعلى رتبة: سفير الاستدامة 🏆";
    }

    // حساب نسبة امتلاء الشريط بدقة (كل نقطة تزيد الشريط فوراً)
    let pct = pts >= 500 ? 100 : Math.min(100, Math.max(0, ((pts - prevTarget) / (target - prevTarget)) * 100));

    // تحديث نص الهدف القادم
    document.querySelectorAll("div, p, span").forEach(el => {
      if (el.children.length === 0 && el.textContent.includes("الهدف القادم:")) {
        el.textContent = `الهدف القادم: ${nextGoalText}`;
      }
    });

    // إيجاد مكان رصيد النقاط وإضافة/تحديث الشريط الطويل تحته
    document.querySelectorAll("div, p, span").forEach(el => {
      if (el.textContent && el.textContent.includes("رصيد نقاطك الخضراء:")) {
        const parent = el.parentElement || el;
        // إخفاء أي شريط قديم مكرر
        parent.querySelectorAll("progress, .old-bar").forEach(old => old.style.display = "none");

        let barWrap = document.getElementById("ecoLongGreenBarWrap");
        if (!barWrap) {
          barWrap = document.createElement("div");
          barWrap.id = "ecoLongGreenBarWrap";
          barWrap.style.cssText = "width:100%; height:14px; background:rgba(255,255,255,0.2); border:1px solid #81c784; border-radius:20px; overflow:hidden; margin:10px 0 14px 0; box-shadow:inset 0 2px 4px rgba(0,0,0,0.2);";
          barWrap.innerHTML = `<div id="ecoLongGreenBarFill" style="height:100%; width:0%; background:linear-gradient(90deg, #43a047, #00e676); border-radius:20px; transition:width 0.4s ease;"></div>`;
          el.insertAdjacentElement("afterend", barWrap);
        }
        const fill = document.getElementById("ecoLongGreenBarFill");
        if (fill) fill.style.width = pct.toFixed(1) + "%";
      }
    });
  },

  // 3. إخفاء النصوص الثابتة (+0.0825 كجم / مرة) من قائمة الأثر البيئي
  cleanStaticPerUseLabels() {
    document.querySelectorAll("div, span, p, small").forEach(el => {
      if (el.children.length === 0) {
        const txt = el.textContent.trim();
        if (txt.includes("/ مرة") || txt === "توفير المياه والكربون") {
          el.style.display = "none";
        }
      }
    });
  },

  // 4. تحديث الأرقام الفعلية لكل قسم والإجمالي الكلي ومعادل الأشجار
  syncImpactUI() {
    this.detectAndSaveCraftUrl();
    this.cleanStaticPerUseLabels();

    const pts = parseInt(localStorage.getItem("ECOLIFE_POINTS") || "0", 10);
    ["userPoints", "totalPoints", "greenPoints", "pointsDisplay"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = pts;
    });

    this.renderGreenProgressBar(pts);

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

    // تحديث الإجمالي الكبير في الأسفل
    const totalIds = ["totalCo2", "savedCo2", "grandTotalCo2"];
    let updatedTotal = false;
    totalIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = totalSum.toFixed(4) + " كجم";
        updatedTotal = true;
      }
    });

    if (!updatedTotal) {
      document.querySelectorAll("div, span, h1, h2, h3, p").forEach(el => {
        if (el.children.length === 0) {
          const txt = el.textContent.trim();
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

    // تحديث معادل الأشجار بناءً على الإجمالي الفعلي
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

  getDynamicTreeEquivalent(totalCo2) {
    if (!totalCo2 || totalCo2 <= 0) {
      return "🌳 يعادل: 0 شجرة (ابدأ باستخدام الأقسام لتوفير الكربون)";
    }
    const annualTrees = (totalCo2 / 21.77).toFixed(4);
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

  // 5. تسجيل النشاط وزيادة عدد الاستخدامات (+1) والكربون والنقاط في القسم الصحيح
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

  // تحديث الأرقام فوراً عند فتح نافذة الأثر البيئي
  document.querySelectorAll("button, a, div").forEach(el => {
    if (el.textContent && el.textContent.includes("الأثر البيئي")) {
      el.addEventListener("click", () => {
        setTimeout(() => EcoTracker.syncImpactUI(), 50);
      });
    }
  });

  const path = window.location.pathname.toLowerCase();

  // 1. صفحات البلاستيك (1 إلى 7): زيادة الاستخدام + إصلاح رابط ورشة التدوير لمنع 404
  const isNumberPage = /plastic[-_]?[1-7]\.html/.test(path);
  if (isNumberPage) {
    EcoTracker.recordActivity("ECOLIFE_CNT_PLASTIC", "ECOLIFE_CO2_PLASTIC", 0.0825, 1);

    // جلب الرابط الحقيقي المحفوظ من الصفحة الرئيسية (أو تخمين الأسماء الشائعة في مشروعك)
    const targetCraftUrl = localStorage.getItem("ECOLIFE_REAL_CRAFT_URL") || "creative-recycling.html";

    let craftBtn = document.getElementById("goToCraftBtn");
    if (!craftBtn) {
      document.querySelectorAll("a, button").forEach(el => {
        if (el.textContent && el.textContent.includes("ورشة التدوير")) {
          craftBtn = el;
        }
      });
    }

    if (craftBtn) {
      if (craftBtn.tagName === "A") {
        craftBtn.href = targetCraftUrl;
      } else {
        craftBtn.onclick = (e) => {
          e.preventDefault();
          window.location.href = targetCraftUrl;
        };
      }
    } else {
      const btn = document.createElement("a");
      btn.id = "goToCraftBtn";
      btn.href = targetCraftUrl;
      btn.textContent = "♻️ الانتقال إلى ورشة التدوير الإبداعي";
      btn.style.cssText = "display:block; width:fit-content; margin:22px auto; background:linear-gradient(135deg,#1b5e20,#2e7d32); color:#fff; padding:13px 26px; border-radius:14px; font-family:'Cairo',sans-serif; font-weight:800; font-size:15px; text-decoration:none; box-shadow:0 6px 18px rgba(0,0,0,0.2); text-align:center;";
      document.body.appendChild(btn);
    }
  }

  // 2. ربط كل قسم من الأقسام الخمسة الباقية لزيادة عدد استخداماته وكربونه بدقة
  let secCfg = null;
  if (path.includes("plant") && !path.includes("planting")) {
    secCfg = { cnt: "ECOLIFE_CNT_DOC", co2: "ECOLIFE_CO2_DOC", val: 0.0450, pts: 1 };
  } else if (path.includes("planting") || path.includes("guide")) {
    secCfg = { cnt: "ECOLIFE_CNT_GUIDE", co2: "ECOLIFE_CO2_GUIDE", val: 0.0625, pts: 1 };
  } else if (path.includes("food")) {
    secCfg = { cnt: "ECOLIFE_CNT_FOOD", co2: "ECOLIFE_CO2_FOOD", val: 0.3400, pts: 1 };
} else if (path.includes("craft") || path.includes("recycle") || path.includes("diy") || path.includes("workshop")) {
secCfg = { cnt: "ECOLIFE_CNT_CRAFT", co2: "ECOLIFE_CO2_CRAFT", val: 0.1850, pts: 2 };
} else if (path.includes("water")) {
secCfg = { cnt: "ECOLIFE_CNT_WATER", co2: "ECOLIFE_CO2_WATER", val: 0.0500, pts: 1 };
}
if (secCfg) {
// منع التكرار المزدوج عند الضغط على أزرار الفحص/التشغيل داخل القسم
document.querySelectorAll("button, .btn").forEach(btn => {
const txt = btn.textContent.trim();
if (txt.includes("رجوع") || txt.includes("الرئيسية") || txt.includes("خروج") || txt.includes("الانتقال") || txt.includes("إغلاق")) return;
btn.addEventListener("click", () => {
EcoTracker.recordActivity(secCfg.cnt, secCfg.co2, secCfg.val, secCfg.pts);
});
});
}
});