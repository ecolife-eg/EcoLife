// 1. حماية الصفحات ومنع الرجوع بالسهم للخلف بعد تسجيل الخروج
(function protectPages() {
  const path = window.location.pathname.toLowerCase();
  const isAuthPage = path.endsWith("index.html") || path.endsWith("signup.html") || path.endsWith("forgot.html") || path.endsWith("/");
  const user = localStorage.getItem("ECOLIFE_CURRENT_USER");

  if (!isAuthPage && !user) {
    window.location.replace("index.html");
  }

  window.addEventListener("pageshow", function(event) {
    if (event.persisted && !isAuthPage && !localStorage.getItem("ECOLIFE_CURRENT_USER")) {
      window.location.replace("index.html");
    }
  });
})();

// 2. إخفاء نافذة الإعدادات فوراً لمنع ظهورها
(function hideModalsImmediately() {
  const s = document.createElement("style");
  s.textContent = `
    #settingsModal, .settings-modal, .modal-overlay {
      display: none !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }
  `;
  document.head.appendChild(s);
})();

const EcoCore = {
  DB_KEY: "ECOLIFE_USERS_DB",
  CURRENT_KEY: "ECOLIFE_CURRENT_USER",

  getUsers() {
    try { return JSON.parse(localStorage.getItem(this.DB_KEY) || "[]"); } catch { return []; }
  },
  saveUsers(users) {
    localStorage.setItem(this.DB_KEY, JSON.stringify(users));
  },
  getCurrentUser() {
    try { return JSON.parse(localStorage.getItem(this.CURRENT_KEY) || "null"); } catch { return null; }
  },

  register(name, email, phone, password) {
    const users = this.getUsers();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPass = String(password || "").trim();
    if (!name.trim() || !cleanEmail || !cleanPass) {
      return { ok: false, msg: "يرجى ملء جميع الخانات!" };
    }
    if (users.some(u => String(u.email).trim().toLowerCase() === cleanEmail)) {
      return { ok: false, msg: "هذا البريد الإلكتروني مسجل من قبل! سجل الدخول به." };
    }
    const newUser = { name: name.trim(), email: cleanEmail, phone: String(phone || "").trim(), password: cleanPass };
    users.push(newUser);
    this.saveUsers(users);
    return { ok: true, user: newUser };
  },

  login(email, password) {
    const users = this.getUsers();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPass = String(password || "").trim();
    const user = users.find(u => String(u.email).trim().toLowerCase() === cleanEmail && String(u.password).trim() === cleanPass);
    if (!user) {
      return { ok: false, msg: "البريد الإلكتروني أو كلمة المرور غير صحيحة!" };
    }
    localStorage.setItem(this.CURRENT_KEY, JSON.stringify(user));
    return { ok: true, user };
  },

  resetPassword(email, newPassword) {
    const users = this.getUsers();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const idx = users.findIndex(u => String(u.email).trim().toLowerCase() === cleanEmail);
    if (idx === -1) return { ok: false, msg: "هذا البريد الإلكتروني غير مسجل!" };
    users[idx].password = String(newPassword || "").trim();
    this.saveUsers(users);
    return { ok: true, msg: "تم تغيير كلمة المرور بنجاح!" };
  },

  logout() {
    localStorage.removeItem(this.CURRENT_KEY);
    window.location.replace("index.html");
  }
};

document.addEventListener("DOMContentLoaded", () => {
  // مسح أي أثر سابق للوضع الليلي لإعادة الألوان الطبيعية الجميلة
  localStorage.removeItem("ECOLIFE_DARK_MODE");
  document.body.classList.remove("dark-mode", "dark");

  // حذف نافذة الإعدادات من الصفحة نهائياً
  const modal = document.getElementById("settingsModal");
  if (modal) modal.remove();

  // حذف أزرار (الإعدادات + الوضع الليلي + الوضع النهاري) نهائياً من الشاشة
  document.querySelectorAll("button, a, div, span").forEach(el => {
    if (el.children.length === 0) {
      const t = el.textContent.trim();
      if (
        t === "الإعدادات" ||
        t.includes("⚙️") ||
        t.includes("الوضع الليلي") ||
        t.includes("الوضع النهاري") ||
        t.includes("🌙") ||
        t.includes("☀️")
      ) {
        const target = el.closest("button, a") || el;
        target.remove();
      }
    }
  });

  // إضافة زر "تسجيل الخروج" واضح ومباشر في الشريط العلوي
  const header = document.querySelector("header, .navbar, nav");
  if (header && !document.getElementById("directLogoutBtn")) {
    const logoutBtn = document.createElement("button");
    logoutBtn.id = "directLogoutBtn";
    logoutBtn.textContent = "تسجيل الخروج 🚪";
    logoutBtn.style.cssText = "background:#c62828; color:#fff; border:none; padding:8px 14px; border-radius:10px; font-family:'Cairo',sans-serif; font-weight:700; cursor:pointer; font-size:13px; margin-right:8px;";
    logoutBtn.onclick = () => EcoCore.logout();
    header.appendChild(logoutBtn);
  }
});
