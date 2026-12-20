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
