const projectPage = document.body.dataset.projectPage;
const projectSections = new Set(["demo", "recordings", "team-report", "data-coverage", "competition-tasks"]);

function syncLanguageLink() {
  const languageLink = document.querySelector(".language");
  const alternate = new URL(languageLink.href);
  alternate.search = window.location.search;
  alternate.hash = window.location.hash;
  languageLink.href = alternate.href;
}

function openLinkedSection() {
  const id = window.location.hash.slice(1);
  if (projectPage && projectSections.has(id)) {
    // Older CVs and bookmarks point to sections that now live on the project site.
    const destination = new URL(projectPage, document.baseURI);
    destination.search = window.location.search;
    destination.hash = id;
    window.location.replace(destination.href);
    return;
  }

  const target = document.getElementById(id);
  let disclosure = target?.closest("details");
  while (disclosure) {
    disclosure.open = true;
    disclosure = disclosure.parentElement?.closest("details");
  }
  if (target && target.closest("details")) target.scrollIntoView({ block: "start" });
  syncLanguageLink();
}

window.addEventListener("hashchange", openLinkedSection);
window.addEventListener("pageshow", openLinkedSection);
openLinkedSection();

const wechat = document.getElementById("wechat");
document.getElementById("show-wechat").addEventListener("click", () => wechat.showModal());
document.getElementById("close-wechat").addEventListener("click", () => wechat.close());
wechat.addEventListener("click", (event) => {
  if (event.target === wechat) {
    const box = wechat.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      wechat.close();
  }
});

const tableOfContents = document.querySelector(".contents nav, .section-index");
if (tableOfContents && "IntersectionObserver" in window) {
  const sectionLinks = [...tableOfContents.querySelectorAll("a")];
  const visibleSections = new Set();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibleSections.add(entry.target.id);
        else visibleSections.delete(entry.target.id);
      }
      const current = sectionLinks.find((link) => visibleSections.has(link.hash.slice(1)));
      for (const link of sectionLinks) {
        if (link === current) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    },
    { rootMargin: "-12% 0px -45% 0px" },
  );
  for (const link of sectionLinks) observer.observe(document.getElementById(link.hash.slice(1)));
}
