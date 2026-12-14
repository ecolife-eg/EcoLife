// 1. نظام التصفير اليومي كل 24 ساعة لعداد الكربون فقط مع بقاء النقاط الخضراء محفوظة
function checkDailyCarbonReset() {
  const now = Date.now();
  const twentyFourHours = 24 * 60 * 60 * 1000;
  const lastReset = parseInt(localStorage.getItem("ECOLIFE_CO2_START_TIME") || "0", 10);

  if (!lastReset) {
    localStorage.setItem("ECOLIFE_CO2_START_TIME", now.toString());
  } else if (now - lastReset >= twentyFourHours) {
    localStorage.setItem("ECOLIFE_REAL_CO2", "0");
    ["DOCTOR", "GUIDE", "PLASTIC", "FOOD", "UPCYCLE"].forEach(m => {
      localStorage.setItem("ECOLIFE_CNT_" + m, "0");
      localStorage.setItem("ECOLIFE_CO2_" + m, "0");
    });
    localStorage.setItem("ECOLIFE_CO2_START_TIME", now.toString());
  }
}

// 2. دالة تسجيل الإنجاز الفعلي
function completeEcoAction(moduleKey, carbonKg, pointsReward) {
  checkDailyCarbonReset();

  const totalCo2 = parseFloat(localStorage.getItem("ECOLIFE_REAL_CO2") || "0") + carbonKg;
  localStorage.setItem("ECOLIFE_REAL_CO2", totalCo2.toFixed(4));

  const countKey = "ECOLIFE_CNT_" + moduleKey;
  const co2Key = "ECOLIFE_CO2_" + moduleKey;
  localStorage.setItem(countKey, parseInt(localStorage.getItem(countKey) || "0", 10) + 1);
  const modCo2 = parseFloat(localStorage.getItem(co2Key) || "0") + carbonKg;
  localStorage.setItem(co2Key, modCo2.toFixed(4));

  const oldPts = parseInt(localStorage.getItem("ECOLIFE_POINTS") || "0", 10);
  const newPts = oldPts + pointsReward;
  localStorage.setItem("ECOLIFE_POINTS", newPts);

  if (oldPts <= 200 && newPts > 200) localStorage.setItem("ECOLIFE_CELEBRATE", "60");
  if (oldPts <= 500 && newPts > 500) localStorage.setItem("ECOLIFE_CELEBRATE", "180");

  showEcoToast(`✅ زاد رصيد نقاطك الخضراء (+${pointsReward} نقطة) ووفّرت ${carbonKg.toFixed(4)} كجم من انبعاثات CO₂`);
}

function showEcoToast(msg) {
  let toast = document.getElementById("ecoLiveToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "ecoLiveToast";
    toast.style.cssText = "position:fixed; bottom:22px; left:50%; transform:translateX(-50%); background:linear-gradient(135deg,#0b2e13,#1b5e20); color:#fff; padding:13px 22px; border-radius:30px; font-family:Cairo,sans-serif; font-weight:800; font-size:13.5px; box-shadow:0 8px 25px rgba(0,0,0,0.35); border:2px solid #81c784; z-index:99999; text-align:center; max-width:92%; transition:opacity 0.4s;";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = "1";
  clearTimeout(window.ecoToastTimer);
  window.ecoToastTimer = setTimeout(() => { toast.style.opacity = "0"; }, 3800);
}

// دالة إضافة زر الانتقال المباشر إلى ورشة التدوير مع تجهيز خيار البلاستيك
function injectUpcyclePlasticButton() {
  if (document.getElementById("goUpcyclePlasticBox")) return;

  const box = document.createElement("div");
  box.id = "goUpcyclePlasticBox";
  box.style.cssText = "max-width:650px; margin:20px auto; padding:16px; background:linear-gradient(135deg,#e8f5e9,#dcedc8); border:2px solid #2e7d32; border-radius:18px; text-align:center; font-family:Cairo,sans-serif; box-shadow:0 6px 18px rgba(27,94,32,0.14);";
  box.innerHTML = `
    <div style="font-size:14.5px; font-weight:900; color:#1b5e20; margin-bottom:8px;">♻️ هل تريد استغلال هذه العبوة البلاستيكية بدلاً من رميها؟</div>
    <button type="button" onclick="window.location.href='upcycling.html?auto=plastic'" style="background:linear-gradient(135deg,#1b5e20,#2e7d32); color:#fff; border:none; padding:12px 20px; border-radius:14px; font-family:Cairo,sans-serif; font-weight:900; font-size:14px; cursor:pointer; box-shadow:0 4px 12px rgba(0,0,0,0.2);">
      🛠️ انتقل إلى ورشة التدوير الإبداعي لإعادة تدوير البلاستيك
    </button>
  `;

  const container = document.querySelector(".container") || document.body;
  container.appendChild(box);
}

// 3. المراقب الدقيق لأزرار النتائج النهائية
document.addEventListener("DOMContentLoaded", () => {
  const path = window.location.pathname.toLowerCase();




  // ب) التحديد التلقائي للبلاستيك عند الوصول إلى ورشة التدوير من فاحص البلاستيك
  if (path.includes("upcycling") && window.location.search.includes("auto=plastic")) {
    setTimeout(() => {
      const selects = document.querySelectorAll("select");
      if (selects.length > 0) {
        const wasteSelect = selects[0];
        for (let i = 0; i < wasteSelect.options.length; i++) {
          const optText = (wasteSelect.options[i].text + " " + wasteSelect.options[i].value).toLowerCase();
          if (optText.includes("بلاستيك") || optText.includes("زجاج") || optText.includes("plastic") || optText.includes("bottle")) {
            wasteSelect.selectedIndex = i;
            wasteSelect.dispatchEvent(new Event("change"));
            break;
          }
        }
        showEcoToast("♻️ تم تحديد (البلاستيك) تلقائياً! اختر الآن المشروع المطلوب");
      }
    }, 250);
  }


  // ج) مراقبة أزرار إظهار النتيجة النهائية في باقي الأقسام
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const txt = (btn.innerText || "").replace(/\s+/g, " ").trim();

    if ((path.includes("plant-doctor") || path.includes("plant-camera")) &&
        (txt.includes("تحليل") || txt.includes("عرض النتائج") || txt.includes("تشخيص"))) {
      completeEcoAction("DOCTOR", 0.0450, 1);
    }
  
    else if ((path.includes("plastic-camera") || path.includes("plastic-inspector")) &&
             (txt.includes("فحص") || txt.includes("تحليل") || txt.includes("نتيجة"))) {
      injectUpcyclePlasticButton();
    }
  });
});
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("span, div, small, p").forEach(el => {
    if (el.children.length === 0) {
      const t = el.textContent.trim();
      if (/^\+\s*\d+/.test(t) || t.includes("نقطة خضراء") || t.includes("توفير") || t.includes("كجم CO2")) {
        el.style.display = "none";
      }
    }
  });
});

