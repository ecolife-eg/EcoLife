const EcoCore = {
  DB_KEY: "ECOLIFE_USERS_DB",
  CURRENT_KEY: "ECOLIFE_CURRENT_USER",
  EMAIL_KEY: "ECOLIFE_USER_EMAIL",
  PHONE_KEY: "ECOLIFE_USER_PHONE",
  NAME_KEY: "ECOLIFE_USER_NAME",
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

  // حفظ البيانات في كل المفاتيح التي يقرأها home.html
  syncUserSession(user) {
    localStorage.setItem(this.CURRENT_KEY, JSON.stringify(user));
    localStorage.setItem(this.EMAIL_KEY, user.email);
    localStorage.setItem(this.PHONE_KEY, user.phone || "غير مسجل");
    localStorage.setItem(this.NAME_KEY, user.name || "");
  },

  // 1. إنشاء حساب جديد
  register(name, email, phone, password) {
    const users = this.getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = (phone || "").trim();
    const cleanPass = password.trim();

    if (!name.trim() || !cleanEmail || !cleanPhone || !cleanPass) {
      return { ok: false, msg: "يرجى ملء جميع الخانات!" };
    }
    if (users.some(u => u.email.trim().toLowerCase() === cleanEmail)) {
      return { ok: false, msg: "هذا البريد الإلكتروني مسجل من قبل! يرجى تسجيل الدخول." };
    }

    const newUser = {
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      password: cleanPass
    };

    users.push(newUser);
    this.saveUsers(users);
    this.syncUserSession(newUser);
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
      return { ok: false, msg: "البريد الإلكتروني أو كلمة المرور غير صحيحة!" };
    }

    this.syncUserSession(user);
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
    localStorage.removeItem(this.EMAIL_KEY);
    localStorage.removeItem(this.PHONE_KEY);
    localStorage.removeItem(this.NAME_KEY);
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

  // 6. إظهار البريد والهاتف الحقيقيين في الإعدادات وإخفاء أرقام توفير الكربون الزائدة فقط
  syncSettingsAndCleanUI() {
    const user = this.getCurrentUser();
    if (user) {
      this.syncUserSession(user);
    }

    const emailVal = localStorage.getItem(this.EMAIL_KEY);
    const phoneVal = localStorage.getItem(this.PHONE_KEY);

    document.querySelectorAll("div, span, p, li, b, strong, small, td").forEach(el => {
      if (el.children.length === 0) {
        const txt = el.textContent.trim();

        // استبدال النصوص الافتراضية بالبريد والهاتف الحقيقيين
        if (emailVal && (txt === "صديق البيئة" || txt === "user@ecolife.com")) {
          el.textContent = emailVal;
        }
        if (phoneVal && (txt === "غير مسجل" || txt === "لم يُسجل")) {
          el.textContent = phoneVal;
        }

        // إخفاء أرقام توفير الكربون داخل الأقسام مع بقاء النقاط الخضراء
        if (/كجم\s*CO2/i.test(txt) || /كيلو\s*جرام/.test(txt) || /توفير\s*الكربون/.test(txt) || /825/.test(txt)) {
          el.style.display = "none";
        }
      }
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  EcoCore.applyTheme();
  EcoCore.syncSettingsAndCleanUI();

  // التأكد من تحديث الإعدادات عند فتح نافذة الإعدادات
  const observer = new MutationObserver(() => {
    EcoCore.syncSettingsAndCleanUI();
  });
  observer.observe(document.body, { childList: true, subtree: true, attributes: true });

  // ربط زر تسجيل الخروج
  document.querySelectorAll("button, a").forEach(btn => {
    if (btn.textContent.includes("تسجيل الخروج") || btn.textContent.includes("خروج")) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        EcoCore.logout();
      });
    }
  });
});
