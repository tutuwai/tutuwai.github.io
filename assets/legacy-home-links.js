const isChinese = document.documentElement.lang === "zh-CN";
const projectSections = new Set([
  "#demo",
  "#recordings",
  "#team-report",
  "#data-coverage",
  "#competition-tasks",
  "#results",
]);
if (projectSections.has(location.hash)) {
  const projectPage = isChinese ? "./research/robosyn/zh.html" : "./research/robosyn/";
  location.replace(projectPage + location.search + location.hash);
} else if (isChinese) {
  location.replace("./" + location.search + location.hash);
}
