// إدارة قاعدة بيانات المستخدمين والجلسة الحالية
const AuthSystem = {
  DB_KEY: "ECOLIFE_USERS_DB",
  CURRENT_KEY: "ECOLIFE_CURRENT_USER",

  getUsers() {
    return JSON.parse(localStorage.getItem(this.DB_KEY) || "[]");
  },

  saveUsers(users) {
    localStorage.setItem(this.DB_KEY, JSON.stringify(users));
  },

  getCurrentUser() {
    return JSON.parse(localStorage.getItem(this.CURRENT_KEY) || "null");
  },

  // 1. إنشاء حساب جديد
  register(name, email, phone, password) {
    const users = this.getUsers();
    const cleanEmail = email.trim().toLowerCase();

    if (users.some(u => u.email === cleanEmail)) {
      return { ok: false, msg: "هذا البريد الإلكتروني مسجل بالفعل!" };
    }

    const newUser = {
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim(),
      password: password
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
    const user = users.find(u => u.email === cleanEmail && u.password === password);

    if (!user) {
      return { ok: false, msg: "البريد الإلكتروني أو كلمة المرور غير صحيحة!" };
    }

    localStorage.setItem(this.CURRENT_KEY, JSON.stringify(user));
    return { ok: true, user };
  },

  // 3. استعادة وتغيير كلمة المرور
  resetPassword(email, phone, newPassword) {
    const users = this.getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const index = users.findIndex(u => u.email === cleanEmail && u.phone === phone.trim());

    if (index === -1) {
      return { ok: false, msg: "البريد الإلكتروني أو رقم الهاتف غير متطابق!" };
    }

    users[index].password = newPassword;
    this.saveUsers(users);
    return { ok: true, msg: "تم تحديث كلمة المرور بنجاح!" };
  },

  // 4. تسجيل الخروج
  logout() {
    localStorage.removeItem(this.CURRENT_KEY);
    window.location.replace("index.html");
  }
};
