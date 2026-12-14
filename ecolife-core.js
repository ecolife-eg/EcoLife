// إخفاء زر الإعدادات ونافذتها فوراً بالـ CSS لمنع فتحها أو تعليقها
(function hideSettingsImmediately() {
  const style = document.createElement("style");
  style.textContent = `
    #settingsModal, .settings-modal, [onclick*="openSettings"], [onclick*="settingsModal"] {
      display: none !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }
  `;
  document.head.appendChild(style);
})();

const EcoCore = {
  DB_KEY: "ECOLIFE_USERS_DB",
  CURRENT_KEY: "ECOLIFE_CURRENT_USER",
  THEME_KEY: "ECOLIFE_DARK_MODE",

  getUsers() {
    try {
      return JSON.parse(localStorage.getItem(this.DB_KEY) || "[]");
    } catch (e) {
      return [];
    }
  },

  saveUsers(users) {
    localStorage.setItem(this.DB_KEY, JSON.stringify(users));
  },

  getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem(this.CURRENT_KEY) || "null");
    } catch (e) {
      return null;
    }
  },

  // 1. إنشاء حساب جديد
  register(name, email, phone, password) {
    const users = this.getUsers();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPass = String(password || "").trim();

    if (!name.trim() || !cleanEmail || !cleanPass) {
      return { ok: false, msg: "يرجى ملء جميع الخانات!" };
    }
    if (users.some(u => String(u.email).trim().toLowerCase() === cleanEmail)) {
      return { ok: false, msg: "هذا البريد الإلكتروني مسجل من قبل! اذهب لتسجيل الدخول." };
    }

    const newUser = {
      name: name.trim(),
      email: cleanEmail,
      phone: String(phone || "").trim(),
      password: cleanPass
    };

    users.push(newUser);
    this.saveUsers(users);
    localStorage.setItem(this.CURRENT_KEY, JSON.stringify(newUser));
    return { ok: true, user: newUser };
  },

  // 2. تسجيل الدخول المباشر
  login(email, password) {
    const users = this.getUsers();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPass = String(password || "").trim();

    const user = users.find(
      u => String(u.email).trim().toLowerCase() === cleanEmail && String(u.password).trim() === cleanPass
    );

    if (!user) {
      return { ok: false, msg: "البريد الإلكتروني أو كلمة المرور غير صحيحة! تأكد من البيانات أو أنشئ حساباً جديداً." };
    }

    localStorage.setItem(this.CURRENT_KEY, JSON.stringify(user));
    return { ok: true, user };
  },

  // 3. تغيير كلمة المرور
  resetPassword(email, newPassword) {
    const users = this.getUsers();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPass = String(newPassword || "").trim();

    const idx = users.findIndex(u => String(u.email).trim().toLowerCase() === cleanEmail);
    if (idx === -1) {
      return { ok: false, msg: "هذا البريد الإلكتروني غير مسجل!" };
    }

    users[idx].password = cleanPass;
    this.saveUsers(users);
    return { ok: true, msg: "تم تغيير كلمة المرور بنجاح!" };
  },

  // 4. تسجيل الخروج
  logout() {
    localStorage.removeItem(this.CURRENT_KEY);
    window.location.replace("index.html");
  },

  // 5. توحيد الوضع الليلي في كل الصفحات
  applyTheme() {
    const isDark = localStorage.getItem(this.THEME_KEY) === "true";
    let darkStyle = document.getElementById("ecolife-global-dark");

    if (isDark) {
      document.body.classList.add("dark-mode", "dark");
      if (!darkStyle) {
        darkStyle = document.createElement("style");
        darkStyle.id = "ecolife-global-dark";
        darkStyle.textContent = `
          body, html { background: #0b1910 !important; color: #e8f5e9 !important; }
          .card, .hero-box, .cats-card, .faq-item, section, .box, .item-card, .container, .wrapper {
            background: #13281b !important; color: #e8f5e9 !important; border-color: #2e7d32 !important;
          }
          input, select, textarea {
            background: #0b1910 !important; color: #ffffff !important; border-color: #4caf50 !important;
          }
          h1, h2, h3, h4, h5, p, span, label, div, li, a, small, strong { color: #e8f5e9 !important; }
          .navbar, header, nav { background: linear-gradient(135deg, #07120b, #102b1a) !important; }
          button, .btn { background-color: #1b5e20 !important; color: #ffffff !important; border-color: #4caf50 !important; }
        `;
        document.head.appendChild(darkStyle);
      }
    } else {
      document.body.classList.remove("dark-mode", "dark");
      if (darkStyle) darkStyle.remove();
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  EcoCore.applyTheme();

  // حذف أي زر يحمل كلمة الإعدادات نهائياً
  document.querySelectorAll("button, a, div, span").forEach(el => {
    if (el.children.length === 0 && (el.textContent.trim() === "الإعدادات" || el.textContent.includes("⚙️"))) {
      const target = el.closest("button, a") || el;
      target.remove();
    }
  });

  // ربط زر الوضع الليلي
  document.querySelectorAll("button, a, div, span").forEach(btn => {
    if (btn.children.length === 0 && (btn.textContent.includes("الوضع الليلي") || btn.textContent.includes("الوضع النهاري") || btn.textContent.includes("🌙") || btn.textContent.includes("☀️"))) {
      const targetBtn = btn.closest("button, a") || btn;
      targetBtn.addEventListener("click", () => {
        const current = localStorage.getItem(EcoCore.THEME_KEY) === "true";
        localStorage.setItem(EcoCore.THEME_KEY, String(!current));
        EcoCore.applyTheme();
      });
    }
  });

  // ربط زر تسجيل الخروج
  document.querySelectorAll("button, a").forEach(btn => {
    if (btn.textContent.includes("تسجيل الخروج")) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        EcoCore.logout();
      });
    }
  });
});
