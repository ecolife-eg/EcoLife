const EcoCore = {
  DB_KEY: "ECOLIFE_USERS_DB",
  CURRENT_KEY: "ECOLIFE_CURRENT_USER",
  DEVICE_KEY: "ECOLIFE_DEVICE_OWNER_ID",
  THEME_KEY: "ECOLIFE_DARK_MODE",

  // إنشاء بصمة فريدة للمتصفح/الجهاز الحالي
  getDeviceId() {
    let devId = localStorage.getItem(this.DEVICE_KEY);
    if (!devId) {
      devId = "DEV_" + Math.random().toString(36).substring(2, 12) + "_" + Date.now();
      localStorage.setItem(this.DEVICE_KEY, devId);
    }
    return devId;
  },

  getUsers() {
    return JSON.parse(localStorage.getItem(this.DB_KEY) || "[]");
  },
  saveUsers(users) {
    localStorage.setItem(this.DB_KEY, JSON.stringify(users));
  },
  getCurrentUser() {
    return JSON.parse(localStorage.getItem(this.CURRENT_KEY) || "null");
  },

  // 1. إنشاء حساب جديد وربطه حصرياً بصاحب الجهاز الحالي
  register(name, email, phone, password) {
    const users = this.getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!name.trim() || !cleanEmail || !phone.trim() || !cleanPass) {
      return { ok: false, msg: "يرجى ملء جميع الخانات!" };
    }
    if (users.some(u => u.email.trim().toLowerCase() === cleanEmail)) {
      return { ok: false, msg: "هذا البريد الإلكتروني مسجل من قبل! لا يمكن تكراره، يرجى إنشاء حساب ببريد آخر." };
    }

    const newUser = {
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      password: cleanPass,
      deviceId: this.getDeviceId(),
      isActiveSession: true
    };

    users.push(newUser);
    this.saveUsers(users);
    localStorage.setItem(this.CURRENT_KEY, JSON.stringify(newUser));
    return { ok: true, user: newUser };
  },

  // 2. تسجيل الدخول: يسمح لصاحب الحساب فقط، ويمنع أي شخص آخر برسالة حمراء
  login(email, password) {
    const users = this.getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();
    const currentDevice = this.getDeviceId();

    const userIndex = users.findIndex(
      u => u.email.trim().toLowerCase() === cleanEmail && String(u.password).trim() === cleanPass
    );

    if (userIndex === -1) {
      return {
        ok: false,
        msg: "هذا الإيميل أو كلمة المرور غير مسجلين على هذا الجهاز أو تم استخدامهما من قبل! لا يمكن الدخول، يجب إنشاء حساب جديد خاص بك."
      };
    }

    const user = users[userIndex];

    // منع الدخول إذا كان الحساب مسجلاً لجهاز آخر أو نشطاً في جلسة أخرى
    if (user.deviceId && user.deviceId !== currentDevice) {
      return {
        ok: false,
        msg: "هذا الإيميل والباسورد مسجلين قبل كده لمستخدم آخر ولا ينفع الدخول بهما! لازم تعمل إنشاء حساب جديد."
      };
    }

    if (user.isActiveSession && !this.getCurrentUser()) {
      return {
        ok: false,
        msg: "هذا الحساب مسجل دخول بالفعل ومستخدم حالياً! لا يمكن دخول شخصين بنفس الحساب، يرجى إنشاء حساب جديد."
      };
    }

    users[userIndex].isActiveSession = true;
    this.saveUsers(users);
    localStorage.setItem(this.CURRENT_KEY, JSON.stringify(users[userIndex]));
    return { ok: true, user: users[userIndex] };
  },

  // 3. تغيير كلمة المرور لصاحب الحساب فقط
  resetPassword(email, newPassword) {
    const users = this.getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = newPassword.trim();
    const currentDevice = this.getDeviceId();

    const idx = users.findIndex(u => u.email.trim().toLowerCase() === cleanEmail);
    if (idx === -1) {
      return { ok: false, msg: "هذا البريد الإلكتروني غير مسجل على هذا الجهاز!" };
    }
    if (users[idx].deviceId && users[idx].deviceId !== currentDevice) {
      return { ok: false, msg: "لا يمكنك تعديل كلمة مرور حساب يخص مستخدماً آخر!" };
    }

    users[idx].password = cleanPass;
    this.saveUsers(users);
    return { ok: true, msg: "تم تغيير كلمة المرور بنجاح!" };
  },

  // 4. تسجيل الخروج الآمن
  logout() {
    const current = this.getCurrentUser();
    if (current) {
      const users = this.getUsers();
      const idx = users.findIndex(u => u.email === current.email);
      if (idx !== -1) {
        users[idx].isActiveSession = false;
        this.saveUsers(users);
      }
    }
    localStorage.removeItem(this.CURRENT_KEY);
    window.location.replace("index.html");
  },

  // 5. توحيد الوضع الليلي
  applyTheme() {
    const isDark = localStorage.getItem(this.THEME_KEY) === "true";
    let darkStyle = document.getElementById("ecolife-global-dark");

    if (isDark) {
      document.body.classList.add("dark-mode", "dark");
      if (!darkStyle) {
        darkStyle = document.createElement("style");
        darkStyle.id = "ecolife-global-dark";
        darkStyle.textContent = `
          body, html { background: #0d1f14 !important; color: #e8f5e9 !important; }
          .card, .hero-box, .cats-card, .faq-item, .modal-content, .settings-box, section, .box, .item-card {
            background: #142b1d !important; color: #e8f5e9 !important; border-color: #2e7d32 !important;
          }
          input, select, textarea {
            background: #0d1f14 !important; color: #fff !important; border-color: #388e3c !important;
          }
          h1, h2, h3, h4, p, span, label, div, li, a { color: #e8f5e9 !important; }
          .navbar, header { background: linear-gradient(135deg, #09170e, #12331f) !important; }
          button, .btn { background-color: #1b5e20 !important; color: #fff !important; }
        `;
        document.head.appendChild(darkStyle);
      }
    } else {
      document.body.classList.remove("dark-mode", "dark");
      if (darkStyle) darkStyle.remove();
    }
  },

  // 6. تنظيف الواجهة وتحديث الإعدادات
  cleanUIAndSyncSettings() {
    const user = this.getCurrentUser();
    const elements = document.querySelectorAll("div, span, p, li, small, b, strong, td, h3, h4");

    elements.forEach(el => {
      if (el.children.length === 0) {
        const txt = el.textContent.trim();
        if (user) {
          if (txt === "صديق البيئة" || txt === "user@ecolife.com") el.textContent = user.email;
          if (txt === "غير مسجل" || txt === "لم يُسجل") el.textContent = user.phone;
        }
        const hidePatterns = [
          /^\+\s*\d+\s*نقطة/,
          /نقطة خضراء/,
          /كجم\s*CO2/i,
          /كيلو\s*جرام/,
          /توفير\s*الكربون/,
          /825/,
          /450\s*من\s*1000/
        ];
        if (hidePatterns.some(regex => regex.test(txt))) {
          el.style.display = "none";
        }
      }
    });

    if (user) {
      ["userName", "profileName", "settingsUserName"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = user.name;
      });
      ["userEmail", "profileEmail", "settingsUserEmail"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = user.email;
      });
      ["userPhone", "profilePhone", "settingsUserPhone"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = user.phone;
      });
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  EcoCore.applyTheme();
  EcoCore.cleanUIAndSyncSettings();

  document.querySelectorAll("button, a, div").forEach(btn => {
    if (btn.children.length === 0 && (btn.textContent.includes("الوضع الليلي") || btn.textContent.includes("الوضع النهاري"))) {
      btn.addEventListener("click", () => {
        setTimeout(() => {
          const isNowDark = document.body.classList.contains("dark-mode") || document.body.classList.contains("dark");
          localStorage.setItem(EcoCore.THEME_KEY, String(isNowDark));
          EcoCore.applyTheme();
        }, 50);
      });
    }
  });
});
