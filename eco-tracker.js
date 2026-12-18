const EcoTracker = {
  // 1. تحديد الحساب الحالي لضمان أن كل مستخدم جديد يبدأ من الصفر والحسابات القديمة محفوظة
  getUserPrefix() {
    const email = (
      localStorage.getItem("ECOLIFE_CURRENT_USER") ||
      localStorage.getItem("userEmail") ||
      localStorage.getItem("email") ||
      "guest"
    ).trim().toLowerCase();
    return `ECOLIFE_${email}_`;
  },

  getVal(key, def = "0") {
    return localStorage.getItem(this.getUserPrefix() + key) ?? def;
  },

  setVal(key, val) {
    localStorage.setItem(this.getUserPrefix() + key, val);
  },

  // 2. التقاط الروابط الحقيقية من الصفحة الرئيسية (خاصة رابط ورشة التدوير لمنع 404)
  detectRealLinks() {
    document.querySelectorAll("a").forEach(a => {
      const txt = a.textContent || "";
      const href = a.getAttribute("href");
      if (!href || href === "#") return;

      if (txt.includes("ورشة التدوير") && !href.includes("plastic")) {
        localStorage.setItem("ECOLIFE_REAL_CRAFT_URL", href);
      }
      if (txt.includes("تسجيل الدخول") || href.includes("login")) {
        localStorage.setItem("ECOLIFE_LOGIN_URL", href);
      }
    });
  },

  // 3. رسم وتحديث الشريط الأخضر الطويل تحت رصيد النقاط الخضراء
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

    const pct = pts >= 500 ? 100 : Math.min(100, Math.max(0, ((pts - prevTarget) / (target - prevTarget)) * 100));

    document.querySelectorAll("div, p, span").forEach(el => {
      if (el.children.length === 0 && el.textContent.includes("الهدف القادم:")) {
        el.textContent = `الهدف القادم: ${nextGoalText}`;
      }
    });

    document.querySelectorAll("div, p, span").forEach(el => {
      if (el.textContent && el.textContent.includes("رصيد نقاطك الخضراء:")) {
        const parent = el.parentElement || el;
        parent.querySelectorAll("progress, .progress, .progress-bar").forEach(old => {
          if (old.id !== "ecoLongGreenBarWrap") old.style.display = "none";
        });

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

  // 4. تنظيف نافذة الأثر البيئي: إخفاء جملة "يعادل كم شتلة/شجرة" والنصوص الثابتة "/ مرة"
  cleanImpactModalLabels() {
    document.querySelectorAll("div, span, p, small, h1, h2, h3").forEach(el => {
      if (el.children.length === 0) {
        const txt = el.textContent.trim();
        if (
          txt.includes("/ مرة") ||
          txt === "توفير المياه والكربون" ||
          txt.includes("يعادل:") ||
          txt.includes("يعادل زراعة") ||
          txt.includes("لم يتم توفير انبعاثات كربون بعد") ||
          txt.includes("شتلة نعناع") ||
          txt.includes("شجيرة مثمرة") ||
          txt.includes("شجرة بالغة")
        ) {
          el.style.display = "none";
        }
      }
    });
  },

  // 5. تحديث كافة الأرقام في الواجهة (الأقسام الستة + الإجمالي الكلي + النقاط)
  syncImpactUI() {
    this.detectRealLinks();
    this.cleanImpactModalLabels();

    const pts = parseInt(this.getVal("POINTS", "0"), 10);
    ["userPoints", "totalPoints", "greenPoints", "pointsDisplay"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = pts;
    });

    this.renderGreenProgressBar(pts);

    const sections = [
      { cntId: "cntDoc", co2Id: "co2Doc", cntKey: "CNT_DOC", co2Key: "CO2_DOC" },
      { cntId: "cntGuide", co2Id: "co2Guide", cntKey: "CNT_GUIDE", co2Key: "CO2_GUIDE" },
      { cntId: "cntPlastic", co2Id: "co2Plastic", cntKey: "CNT_PLASTIC", co2Key: "CO2_PLASTIC" },
      { cntId: "cntFood", co2Id: "co2Food", cntKey: "CNT_FOOD", co2Key: "CO2_FOOD" },
      { cntId: "cntCraft", co2Id: "co2Craft", cntKey: "CNT_CRAFT", co2Key: "CO2_CRAFT" },
      { cntId: "cntWater", co2Id: "co2Water", cntKey: "CNT_WATER", co2Key: "CO2_WATER" }
    ];

    let totalSum = 0;
    sections.forEach(s => {
      const c = parseInt(this.getVal(s.cntKey, "0"), 10);
      const m = parseFloat(this.getVal(s.co2Key, "0"));
      totalSum += m;

      const cEl = document.getElementById(s.cntId);
      const mEl = document.getElementById(s.co2Id);
      if (cEl) cEl.textContent = c;
      if (mEl) mEl.textContent = m.toFixed(4) + " كجم";
    });

    this.setVal("REAL_CO2", totalSum.toFixed(4));

    // تحديث الإجمالي الكلي لتوفير انبعاثات الكربون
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
  },

  // 6. تسجيل الاستخدام الفعلي (+1 استخدام + كربون القسم + النقاط)
  recordActivity(cntKey, co2Key, co2Amount, ptsToAdd = 1) {
    const oldPts = parseInt(this.getVal("POINTS", "0"), 10);
    this.setVal("POINTS", oldPts + ptsToAdd);

    const oldCnt = parseInt(this.getVal(cntKey, "0"), 10);
    this.setVal(cntKey, oldCnt + 1);

    const oldSecCo2 = parseFloat(this.getVal(co2Key, "0"));
    this.setVal(co2Key, (oldSecCo2 + co2Amount).toFixed(4));

    this.syncImpactUI();
  },

  // 7. دوال أزرار الإعدادات الثلاثة (إعادة ضبط، تسجيل خروج، إغلاق)
  factoryReset() {
    if (!confirm("هل أنت متأكد من إعادة ضبط المصنع وتصفير جميع النقاط والاستخدامات والكربون؟")) return;
    const keysToZero = [
      "POINTS", "REAL_CO2",
      "CNT_DOC", "CO2_DOC",
      "CNT_GUIDE", "CO2_GUIDE",
      "CNT_PLASTIC", "CO2_PLASTIC",
      "CNT_FOOD", "CO2_FOOD",
      "CNT_CRAFT", "CO2_CRAFT",
      "CNT_WATER", "CO2_WATER"
    ];
    keysToZero.forEach(k => this.setVal(k, "0"));
    this.syncImpactUI();
    alert("✅ تم تصفير جميع النقاط والاستخدامات وانبعاثات الكربون بنجاح!");
  },

  logoutUser() {
    localStorage.removeItem("ECOLIFE_CURRENT_USER");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("email");
    // التوجه لصفحة تسجيل الدخول (index.html أو حسب إعداد السيرفر لديك)
    window.location.href = "index.html";
  },

  closeSettingsModal() {
    document.querySelectorAll("div, section, dialog").forEach(el => {
      if (el.textContent && el.textContent.includes("إعدادات الحساب") && el.style.display !== "none") {
        // إخفاء النافذة المنبثقة للإعدادات والعودة للصفحة الرئيسية
        if (el.classList.contains("modal") || el.id.toLowerCase().includes("setting") || getComputedStyle(el).position === "fixed") {
          el.style.display = "none";
        }
      }
    });
  }
};

// ربط أحداث تسجيل الدخول/إنشاء الحساب لحفظ إيميل المستخدم الحالي تلقائياً
document.addEventListener("submit", (e) => {
  const emailInput = e.target.querySelector("input[type='email'], input[name*='email'], #email");
  if (emailInput && emailInput.value) {
    localStorage.setItem("ECOLIFE_CURRENT_USER", emailInput.value.trim().toLowerCase());
  }
});

document.addEventListener("DOMContentLoaded", () => {
  EcoTracker.syncImpactUI();

  // ربط أزرار نافذة الإعدادات الثلاثة (إعادة ضبط / تسجيل خروج / إغلاق)
  document.querySelectorAll("button, a").forEach(btn => {
    const txt = btn.textContent.trim();
    if (txt.includes("إعادة ضبط المصنع")) {
      btn.onclick = (e) => { e.preventDefault(); EcoTracker.factoryReset(); };
    } else if (txt.includes("تسجيل الخروج")) {
      btn.onclick = (e) => { e.preventDefault(); EcoTracker.logoutUser(); };
    } else if (txt === "إغلاق" && btn.closest("div")?.textContent.includes("إعدادات الحساب")) {
      btn.onclick = (e) => { e.preventDefault(); EcoTracker.closeSettingsModal(); };
    } else if (txt.includes("الأثر البيئي")) {
      btn.addEventListener("click", () => setTimeout(() => EcoTracker.syncImpactUI(), 50));
    }
  });

  const path = window.location.pathname.toLowerCase();

  // 1. صفحات أرقام البلاستيك (1 إلى 7): زيادة الاستخدام + إصلاح رابط ورشة التدوير لمنع 404
  const isNumberPage = /plastic[-_]?[1-7]\.html/.test(path);
  if (isNumberPage) {
    EcoTracker.recordActivity("CNT_PLASTIC", "CO2_PLASTIC", 0.0825, 1);

    const targetCraftUrl = localStorage.getItem("ECOLIFE_REAL_CRAFT_URL") || "craft.html";
    let craftBtn = document.getElementById("goToCraftBtn");
    if (!craftBtn) {
      document.querySelectorAll("a, button").forEach(el => {
        if (el.textContent && el.textContent.includes("ورشة التدوير")) craftBtn = el;
      });
    }

    if (craftBtn) {
      if (craftBtn.tagName === "A") {
        craftBtn.href = targetCraftUrl;
      } else {
يُرجى استخدام الرمز البرمجي بحذر.
craftBtn.onclick = (e) => { e.preventDefault(); window.location.href = targetCraftUrl; };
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
// 2. ربط أزرار التنفيذ الحقيقية داخل كل قسم (بناءً على النصوص الدقيقة في ملفاتك)
document.querySelectorAll("button, .btn").forEach(btn => {
const txt = btn.textContent.trim();
// 1. طبيب النبات الذكي
if (txt.includes("التقط صورة وحلل فوراً") || txt.includes("تحليل النبات وعرض النتائج")) {
btn.addEventListener("click", () => EcoTracker.recordActivity("CNT_DOC", "CO2_DOC", 0.0450, 1));
}
// 2. مرشد الزراعة حسب المكان
else if (txt.includes("اعرض خطة الزراعة المتكاملة")) {
btn.addEventListener("click", () => EcoTracker.recordActivity("CNT_GUIDE", "CO2_GUIDE", 0.0625, 1));
}
// 3. ماسح البلاستيك بالكاميرا
else if (txt.includes("التقط صورة وحلل بالذكاء الاصطناعي")) {
btn.addEventListener("click", () => EcoTracker.recordActivity("CNT_PLASTIC", "CO2_PLASTIC", 0.0825, 1));
}
// 4. منقذ الطعام
else if (txt.includes("اعرض طريقة الإنقاذ والطبخ")) {
btn.addEventListener("click", () => EcoTracker.recordActivity("CNT_FOOD", "CO2_FOOD", 0.3400, 1));
}
// 5. ورشة التدوير الإبداعي
else if (txt.includes("اعرض طريقة الصنع خطوة بخطوة")) {
btn.addEventListener("click", () => EcoTracker.recordActivity("CNT_CRAFT", "CO2_CRAFT", 0.1850, 2));
}
// 6. مستشار ترشيد المياه
else if (txt.includes("اعرض خطة توفير المياه والكربون")) {
btn.addEventListener("click", () => EcoTracker.recordActivity("CNT_WATER", "CO2_WATER", 0.0500, 1));
}
});
});