// محرك تتبع النقاط الخضراء وتوفير انبعاثات الكربون (CO2) لكل الأقسام
const EcoTracker = {
  POINTS_KEY: "ECOLIFE_GREEN_POINTS",
  CO2_KEY: "ECOLIFE_SAVED_CO2",
  COUNTS_KEY: "ECOLIFE_SECTION_COUNTS",

  getPoints() {
    return parseInt(localStorage.getItem(this.POINTS_KEY) || "0", 10);
  },
  getCO2() {
    return parseFloat(localStorage.getItem(this.CO2_KEY) || "0");
  },
  getCounts() {
    try {
      return JSON.parse(localStorage.getItem(this.COUNTS_KEY) || '{"doc":0,"guide":0,"plastic":0,"food":0,"craft":0,"water":0}');
    } catch {
      return { doc: 0, guide: 0, plastic: 0, food: 0, craft: 0, water: 0 };
    }
  },

  // تسجيل إنجاز جديد وزيادة النقاط والكربون فوراً
  addImpact(sectionKey, pointsToAdd, co2ToAdd) {
    const newPoints = this.getPoints() + pointsToAdd;
    const newCO2 = parseFloat((this.getCO2() + co2ToAdd).toFixed(4));
    const counts = this.getCounts();

    if (counts[sectionKey] !== undefined) {
      counts[sectionKey] += 1;
    }

    localStorage.setItem(this.POINTS_KEY, String(newPoints));
    localStorage.setItem(this.CO2_KEY, String(newCO2));
    localStorage.setItem(this.COUNTS_KEY, JSON.stringify(counts));

    this.updateHomeUI();
    this.showToast(`🎉 تم إضافة +${pointsToAdd} نقطة خضراء وتوفير ${co2ToAdd} كجم CO₂!`);
  },

  // تحديث الأرقام في الصفحة الرئيسية والقائمة الجانبية
  updateHomeUI() {
    const pts = this.getPoints();
    const co2 = this.getCO2();
    const counts = this.getCounts();

    // تحديث العدادات الرئيسية
    ["totalPoints", "greenPoints", "userPoints", "pointsCount"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = pts;
    });

    ["totalCO2", "savedCO2", "co2Saved", "carbonSaved"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = co2.toFixed(2);
    });

    // تحديث عدادات الأقسام الستة في القائمة الجانبية (الظاهرة في صورتك)
    const map = {
      doc: { cnt: "cntDoc", co2: "co2Doc", rate: 0.045 },
      guide: { cnt: "cntGuide", co2: "co2Guide", rate: 0.0625 },
      plastic: { cnt: "cntPlastic", co2: "co2Plastic", rate: 0.0825 },
      food: { cnt: "cntFood", co2: "co2Food", rate: 0.34 },
      craft: { cnt: "cntCraft", co2: "co2Craft", rate: 0.15 },
      water: { cnt: "cntWater", co2: "co2Water", rate: 0.05 }
    };

    Object.keys(map).forEach(key => {
      const item = map[key];
      const countVal = counts[key] || 0;
      const cntEl = document.getElementById(item.cnt);
      const co2El = document.getElementById(item.co2);
      if (cntEl) cntEl.textContent = countVal;
      if (co2El) co2El.textContent = (countVal * item.rate).toFixed(4) + " كجم";
    });
  },

  // إشعار فوري يظهر للمستخدم عند إتمام أي عملية
  showToast(message) {
    let toast = document.getElementById("eco-impact-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "eco-impact-toast";
      toast.style.cssText = "position:fixed; bottom:24px; left:50%; transform:translateX(-50%); background:#1b5e20; color:#fff; padding:12px 22px; border-radius:14px; font-family:'Cairo',sans-serif; font-weight:700; font-size:14px; box-shadow:0 8px 25px rgba(0,0,0,0.3); z-index:99999; transition:opacity 0.3s;";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.style.opacity = "1";
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => {
      toast.style.opacity = "0";
    }, 3000);
  }
};

// ربط تلقائي لكل الأزرار التفاعلية داخل صفحات الأقسام الستة
document.addEventListener("DOMContentLoaded", () => {
  EcoTracker.updateHomeUI();

  const page = window.location.pathname.toLowerCase();
  let currentSection = null;
  let co2Value = 0.05;

  if (page.includes("plant-doctor") || page.includes("plant-camera")) {
    currentSection = "doc";
    co2Value = 0.045;
  } else if (page.includes("planting")) {
    currentSection = "guide";
    co2Value = 0.0625;
  } else if (page.includes("plastic")) {
    currentSection = "plastic";
    co2Value = 0.0825;
  } else if (page.includes("food")) {
    currentSection = "food";
    co2Value = 0.34;
  } else if (page.includes("craft") || page.includes("recycle") || page.includes("diy")) {
    currentSection = "craft";
    co2Value = 0.15;
  } else if (page.includes("water")) {
    currentSection = "water";
    co2Value = 0.05;
  }

  // عند الضغط على أي زر فحص أو حساب أو تنفيذ داخل القسم، يتم احتساب النقاط والكربون فوراً
  if (currentSection) {
    document.querySelectorAll("button, .btn, .option-card, .choice-card").forEach(btn => {
      const txt = btn.textContent.trim();
      // استثناء أزرار الرجوع أو التنقل
      if (txt.includes("رجوع") || txt.includes("الرئيسية") || txt.includes("خروج")) return;

      btn.addEventListener("click", () => {
        EcoTracker.addImpact(currentSection, 5, co2Value);
      });
    });
  }
});

// إتاحة الدالة عالمياً لو أي زر بيناديها بالاسم القديم
window.recordEcoAction = function(section, pts, co2) {
  EcoTracker.addImpact(section || "doc", pts || 5, co2 || 0.05);
};
