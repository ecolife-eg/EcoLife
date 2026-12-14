const EcoCore = {
  DB_KEY: "ECOLIFE_USERS_DB",
  CURRENT_KEY: "ECOLIFE_CURRENT_USER",
  THEME_KEY: "ECOLIFE_DARK_MODE",

  getUsers() {
    return JSON.parse(localStorage.getItem(this.DB_KEY) || "[]");
  },
  saveUsers(users) {
    localStorage.setItem(this.DB_KEY, JSON.stringify(users));
  },
  getCurrentUser() {
    return JSON.parse(localStorage.getItem(this.CURRENT_KEY) || "null");
  },

  // 1. إنشاء حساب جديد وحفظ الجلسة للدخول التلقائي
  register(name, email, phone, password) {
    const users = this.getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!name.trim() || !cleanEmail || !cleanPass) {
      return { ok: false, msg: "يرجى ملء جميع الخانات!" };
    }
    if (users.some(u => u.email.trim().toLowerCase() === cleanEmail)) {
      return { ok: false, msg: "هذا البريد الإلكتروني مسجل من قبل! يرجى تسجيل الدخول أو استخدام بريد آخر." };
    }

    const newUser = {
      name: name.trim(),
      email: cleanEmail,
      phone: (phone || "").trim(),
      password: cleanPass
    };

    users.push(newUser);
    this.saveUsers(users);
    localStorage.setItem(this.CURRENT_KEY, JSON.stringify(newUser));
    return { ok: true, user: newUser };
  },

  // 2. تسجيل الدخول
  login(email, password) {
    const users = this.getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    const user = users.find(
      u => u.email.trim().toLowerCase() === cleanEmail && String(u.password).trim() === cleanPass
    );

    if (!user) {
      return {
        ok: false,
        msg: "البريد الإلكتروني أو كلمة المرور غير صحيحة! تأكد من البيانات أو أنشئ حساباً جديداً."
      };
    }

    localStorage.setItem(this.CURRENT_KEY, JSON.stringify(user));
    return { ok: true, user };
  },

  // 3. تغيير كلمة المرور
  resetPassword(email, newPassword) {
    const users = this.getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = newPassword.trim();

    const idx = users.findIndex(u => u.email.trim().toLowerCase() === cleanEmail);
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

  // 6. إصلاح الإعدادات (إظهار البريد الحقيقي وحذف رقم الهاتف نهائياً)
  cleanUIAndSyncSettings() {
    const user = this.getCurrentUser();
    const elements = document.querySelectorAll("div, span, p, li, small, b, strong, td, h3, h4");

    elements.forEach(el => {
      const txt = el.textContent.trim();

      // إخفاء صف رقم الهاتف بالكامل من نافذة الإعدادات
      if (txt.includes("رقم الهاتف") || txt.includes("غير مسجل")) {
        const parentRow = el.closest(".info-row, .setting-item, .row, p, li, div");
        if (parentRow && parentRow.textContent.length < 80) {
          parentRow.style.display = "none";
        } else {
          el.style.display = "none";
        }
      }

      // استبدال كلمة "صديق البيئة" بالبريد الإلكتروني الحقيقي
      if (user && el.children.length === 0) {
        if (txt.includes("صديق البيئة") || txt === "user@ecolife.com") {
          el.textContent = user.email;
        }
      }

      // إخفاء أرقام توفير الكربون داخل الأقسام مع الإبقاء على النقاط الخضراء
      if (el.children.length === 0) {
        const hidePatterns = [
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
      ["userEmail", "profileEmail", "settingsUserEmail", "accountEmail"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = user.email;
      });
    }
  }
};

// مراقب مستمر للتأكد من تحديث الإعدادات فور فتح نافذة الإعدادات
document.addEventListener("DOMContentLoaded", () => {
  EcoCore.applyTheme();
  EcoCore.cleanUIAndSyncSettings();

  // إعادة فحص الإعدادات عند الضغط على أي زر (مثل زر الإعدادات)
  document.body.addEventListener("click", () => {
    setTimeout(() => EcoCore.cleanUIAndSyncSettings(), 50);
  });

  // ربط أزرار تسجيل الخروج بدالة الخروج الموحدة
  document.querySelectorAll("button, a").forEach(btn => {
    if (btn.textContent.includes("تسجيل الخروج") || btn.textContent.includes("خروج")) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        EcoCore.logout();
      });
    }
  });
});
