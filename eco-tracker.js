// اكتب هنا اسم ملف "ورشة التدوير الإبداعي" الموجود في مجلدك تحت signup.html
const REAL_WORKSHOP_FILE = "workshop.html"; 

const EcoTracker = {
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

  setupSettingsSystem() {
    if (!document.getElementById("customSettingsModal")) {
      const modal = document.createElement("div");
      modal.id = "customSettingsModal";
      modal.style.cssText = "display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.75); z-index:99999; align-items:center; justify-content:center; font-family:'Cairo',sans-serif; direction:rtl;";
      modal.innerHTML = `
        <div style="background:#ffffff; color:#1b5e20; width:90%; max-width:380px; border-radius:22px; padding:25px; text-align:center; box-shadow:0 15px 35px rgba(0,0,0,0.4); border:3px solid #2e7d32;">
          <h3 style="margin:0 0 20px 0; font-size:22px; font-weight:900;">⚙ إعدادات الحساب</h3>
          <button id="btnFactoryReset" style="width:100%; padding:13px; margin-bottom:12px; background:#ff9800; color:#fff; border:none; border-radius:14px; font-size:16px; font-weight:800; cursor:pointer; font-family:inherit;">🔄 إعادة ضبط المصنع</button>
          <button id="btnLogoutAccount" style="width:100%; padding:13px; margin-bottom:12px; background:#d32f2f; color:#fff; border:none; border-radius:14px; font-size:16px; font-weight:800; cursor:pointer; font-family:inherit;">🚪 تسجيل الخروج</button>
          <button id="btnCloseSettings" style="width:100%; padding:12px; background:#2e7d32; color:#fff; border:none; border-radius:14px; font-size:16px; font-weight:800; cursor:pointer; font-family:inherit;">✖ إغلاق</button>
        </div>
      `;
      document.body.appendChild(modal);

      document.getElementById("btnFactoryReset").onclick = () => this.factoryReset();
      document.getElementById("btnLogoutAccount").onclick = () => this.logoutUser();
      document.getElementById("btnCloseSettings").onclick = () => { modal.style.display = "none"; };
    }

    document.querySelectorAll("button, a, div, span").forEach(el => {
      if (el.children.length === 0 && el.textContent.includes("الإعدادات")) {
        el.style.cursor = "pointer";
        el.onclick = (e) => {
          e.preventDefault();
          document.getElementById("customSettingsModal").style.display = "flex";
        };
      }
    });
  },

  syncImpactUI() {
    // إخفاء جملة "يعادل" والنصوص الثابتة "/ مرة"
    const carbEq = document.getElementById("carbonEquivalent");
    if (carbEq) carbEq.style.display = "none";

    document.querySelectorAll("div, span, p, small, h1, h2, h3").forEach(el => {
      if (el.children.length === 0) {
        const txt = el.textContent.trim();
        if (txt.includes("/ مرة") || txt === "توفير المياه والكربون" || txt.includes("يعادل:")) {
          el.style.display = "none";
        }
      }
    });

    // تحديث النقاط والشريط الأخضر (myGreenBar)
    const pts = parseInt(this.getVal("POINTS", "0"), 10);
    ["pointsDisplay", "userPoints", "totalPoints", "greenPoints"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = pts;
    });

    const bar = document.getElementById("myGreenBar");
    if (bar) {
      const target = pts < 201 ? 201 : 500;
      const pct = pts >= 500 ? 100 : Math.min(100, (pts / target) * 100);
      bar.style.width = pct.toFixed(1) + "%";
    }

    // تجميع الكربون والاستخدامات للأقسام الستة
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

    // تحديث الإجمالي الحقيقي في خانة scico2
    const scico2El = document.getElementById("scico2");
    if (scico2El) scico2El.textContent = totalSum.toFixed(4) + " كجم";
  },

  recordActivity(cntKey, co2Key, co2Amount, ptsToAdd = 1) {
    this.setVal("POINTS", parseInt(this.getVal("POINTS", "0"), 10) + ptsToAdd);
    this.setVal(cntKey, parseInt(this.getVal(cntKey, "0"), 10) + 1);
    this.setVal(co2Key, (parseFloat(this.getVal(co2Key, "0")) + co2Amount).toFixed(4));
    this.syncImpactUI();
  },

  factoryReset() {
    if (!confirm("هل أنت متأكد من تصفير جميع النقاط والاستخدامات والكربون؟")) return;
    ["POINTS", "CNT_DOC", "CO2_DOC", "CNT_GUIDE", "CO2_GUIDE", "CNT_PLASTIC", "CO2_PLASTIC", "CNT_FOOD", "CO2_FOOD", "CNT_CRAFT", "CO2_CRAFT", "CNT_WATER", "CO2_WATER"].forEach(k => this.setVal(k, "0"));
    this.syncImpactUI();
    document.getElementById("customSettingsModal").style.display = "none";
    alert("✅ تم التصفير بنجاح!");
  },

  logoutUser() {
    localStorage.removeItem("ECOLIFE_CURRENT_USER");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("email");
    window.location.href = "index.html";
  }
};

document.addEventListener("submit", (e) => {
  const emailInput = e.target.querySelector("input[type='email'], input[name*='email'], #email");
  if (emailInput && emailInput.value) {
    localStorage.setItem("ECOLIFE_CURRENT_USER", emailInput.value.trim().toLowerCase());
  }
});

document.addEventListener("DOMContentLoaded", () => {
  EcoTracker.setupSettingsSystem();
  EcoTracker.syncImpactUI();

  document.querySelectorAll("button, a, div").forEach(el => {
    if (el.textContent && el.textContent.includes("الأثر البيئي")) {
      el.addEventListener("click", () => setTimeout(() => EcoTracker.syncImpactUI(), 50));
    }
  });

  const path = window.location.pathname.toLowerCase();

  if (/plastic[-_]?[1-7]\.html/.test(path)) {
    EcoTracker.recordActivity("CNT_PLASTIC", "CO2_PLASTIC", 0.0825, 1);

    const btn = document.createElement("a");
    btn.id = "goToCraftBtn";
    btn.href = REAL_WORKSHOP_FILE;
    btn.textContent = "♻️ الانتقال إلى ورشة التدوير الإبداعي";
    btn.style.cssText = "display:block; width:fit-content; margin:25px auto; background:linear-gradient(135deg,#1b5e20,#2e7d32); color:#fff; padding:14px 28px; border-radius:14px; font-family:'Cairo',sans-serif; font-weight:800; font-size:16px; text-decoration:none; box-shadow:0 6px 18px rgba(0,0,0,0.25); text-align:center;";
    document.body.appendChild(btn);
  }

  document.querySelectorAll("button, .btn").forEach(btn => {
    const txt = btn.textContent.trim();
    if (txt.includes("التقط صورة وحلل فوراً") || txt.includes("تحليل النبات وعرض النتائج")) {
      btn.addEventListener("click", () => EcoTracker.recordActivity("CNT_DOC", "CO2_DOC", 0.0450, 1));
    } else if (txt.includes("اعرض خطة الزراعة المتكاملة")) {
      btn.addEventListener("click", () => EcoTracker.recordActivity("CNT_GUIDE", "CO2_GUIDE", 0.0625, 1));
    } else if (txt.includes("التقط صورة وحلل بالذكاء الاصطناعي")) {
      btn.addEventListener("click", () => EcoTracker.recordActivity("CNT_PLASTIC", "CO2_PLASTIC", 0.0825, 1));
    } else if (txt.includes("اعرض طريقة الإنقاذ والطبخ")) {
      btn.addEventListener("click", () => EcoTracker.recordActivity("CNT_FOOD", "CO2_FOOD", 0.3400, 1));
    } else if (txt.includes("اعرض طريقة الصنع خطوة بخطوة")) {
      btn.addEventListener("click", () => EcoTracker.recordActivity("CNT_CRAFT", "CO2_CRAFT", 0.1850, 2));
    } else if (txt.includes("اعرض خطة توفير المياه والكربون")) {
      btn.addEventListener("click", () => EcoTracker.recordActivity("CNT_WATER", "CO2_WATER", 0.0500, 1));
    }
  });
});
