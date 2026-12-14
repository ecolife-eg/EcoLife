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

  logout() {
    localStorage.removeItem(this.CURRENT_KEY);
    window.location.replace("index.html");
  },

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

  // إخفاء البريد والهاتف والنقاط الخضراء من نافذة الإعدادات وإبقاء إعادة الضبط وتسجيل الخروج فقط
  cleanSettingsModal() {
    const targetPhrases = [
      "البريد الإلكتروني",
      "صديق البيئة",
      "رقم الهاتف",
      "غير مسجل",
      "النقاط الخضراء",
      "نقطة خضراء",
      "توفير الكربون",
      "825",
      "450 من 1000"
    ];

    // البحث داخل نوافذ الإعدادات أو أي صف يعرض هذه النصوص وإخفاؤه فوراً
    document.querySelectorAll("div, p, li, tr, span").forEach(el => {
      // استثناء الأزرار حتى لا نُخفي زر إعادة الضبط أو تسجيل الخروج
      if (el.tagName === "BUTTON" || el.querySelector("button")) return;

      const text = el.textContent.trim();
      if (text.length > 0 && text.length < 70) {
        if (targetPhrases.some(phrase => text.includes(phrase))) {
          el.style.setProperty("display", "none", "important");
        }
      }
    });
  }
};

document.addEventListener("DOMContentLoaded", () => {
  EcoCore.applyTheme();
  EcoCore.cleanSettingsModal();

  // مراقب ذكي يمسح تلك الصفوف فوراً في نفس اللحظة التي تفتح فيها نافذة الإعدادات
  const observer = new MutationObserver(() => {
    EcoCore.cleanSettingsModal();
  });
  observer.observe(document.body, { childList: true, subtree: true, attributes: true });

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
