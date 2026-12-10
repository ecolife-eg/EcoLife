// 300 مستوى علمي متدرج بدقة (كل مستوى = +0.0150 كجم من مجموع توفير الأقسام الخمسة)
const ecoMilestones300 = [];

for (let level = 1; level <= 300; level++) {
  const reqCo2 = parseFloat((level * 0.0150).toFixed(4));
  ecoMilestones300.push({ level: level, minCo2: reqCo2 });
}

// المعادلة العلمية الحقيقية المعتمدة على مجموع توفير الأقسام الخمسة
function getCarbonMilestoneText(fiveModulesSum) {
  if (!fiveModulesSum || fiveModulesSum <= 0) {
    return "🌳 يعادل: 0 (لم يتم توفير انبعاثات كربون بعد)";
  }

  // الحساب العلمي الدقيق:
  // شتلة النعناع الصغيرة تمتص 0.0020 كجم (2 جرام) CO2 يومياً
  // الشجيرة المتوسطة تمتص 0.0300 كجم (30 جرام) CO2 يومياً
  // الشجرة البالغة تمتص 0.0600 كجم (60 جرام) CO2 يومياً
  const mintSeedlings = Math.max(1, Math.round(fiveModulesSum / 0.0020));
  const level = Math.min(300, Math.max(1, Math.round(fiveModulesSum / 0.0150)));

  if (fiveModulesSum < 0.0600) {
    return `🌱 مستوى (${level}/300): يعادل امتصاص ${mintSeedlings} شتلة نعناع صغيرة لـ CO₂ اليوم`;
  } else if (fiveModulesSum < 0.3000) {
    const youngTrees = (fiveModulesSum / 0.0300).toFixed(1);
    return `🌿 مستوى (${level}/300): يعادل عمل ${youngTrees} شجيرة مثمرة صغيرة في تنقية الهواء اليوم`;
  } else {
    const matureTrees = (fiveModulesSum / 0.0600).toFixed(1);
    return `🌳 مستوى (${level}/300): يعادل عمل ${matureTrees} شجرة بالغة في امتصاص الكربون اليوم`;
  }
}
