// محرك المزامنة وتحديث الأثر البيئي بالمفاتيح الأصلية الدقيقة للمنصة
document.addEventListener("DOMContentLoaded", () => {
  // 1. تحديث الأرقام في الصفحة الرئيسية وقائمة الأثر البيئي من المفاتيح الأصلية
  const pts = parseInt(localStorage.getItem("ECOLIFE_POINTS") || "0", 10);
  const co2 = parseFloat(localStorage.getItem("ECOLIFE_REAL_CO2") || "0");

  const ptsEl = document.getElementById("userPoints") || document.getElementById("totalPoints");
  if (ptsEl) ptsEl.textContent = pts;

  const co2El = document.getElementById("totalCo2") || document.getElementById("savedCo2");
  if (co2El) co2El.textContent = co2.toFixed(4);

  // تحديث عدادات الأقسام الستة في قائمة الأثر البيئي
  const sections = [
    { cntId: "cntDoc", co2Id: "co2Doc", cntKey: "ECOLIFE_CNT_DOC", co2Key: "ECOLIFE_CO2_DOC" },
    { cntId: "cntGuide", co2Id: "co2Guide", cntKey: "ECOLIFE_CNT_GUIDE", co2Key: "ECOLIFE_CO2_GUIDE" },
    { cntId: "cntPlastic", co2Id: "co2Plastic", cntKey: "ECOLIFE_CNT_PLASTIC", co2Key: "ECOLIFE_CO2_PLASTIC" },
    { cntId: "cntFood", co2Id: "co2Food", cntKey: "ECOLIFE_CNT_FOOD", co2Key: "ECOLIFE_CO2_FOOD" },
    { cntId: "cntCraft", co2Id: "co2Craft", cntKey: "ECOLIFE_CNT_CRAFT", co2Key: "ECOLIFE_CO2_CRAFT" },
    { cntId: "cntWater", co2Id: "co2Water", cntKey: "ECOLIFE_CNT_WATER", co2Key: "ECOLIFE_CO2_WATER" }
  ];

  sections.forEach(sec => {
    const cVal = parseInt(localStorage.getItem(sec.cntKey) || "0", 10);
    const co2Val = parseFloat(localStorage.getItem(sec.co2Key) || "0");
    const cEl = document.getElementById(sec.cntId);
    const mEl = document.getElementById(sec.co2Id);
    if (cEl) cEl.textContent = cVal;
    if (mEl) mEl.textContent = co2Val.toFixed(4) + " كجم";
  });
});
