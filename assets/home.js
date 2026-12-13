const bio = document.getElementById("about");
const bioButton = document.getElementById("aboutToggle");
function showBio(open) {
  bio.hidden = !open;
  bioButton.setAttribute("aria-expanded", String(open));
  bioButton.querySelector("span").textContent = open ? "Less about me" : "More about me";
}
bioButton.hidden = false;
showBio(location.hash === "#about");
bioButton.addEventListener("click", () => {
  if (!bio.hidden && location.hash === "#about") {
    history.replaceState(null, "", location.pathname + location.search);
  }
  showBio(bio.hidden);
});
window.addEventListener("hashchange", () => {
  if (location.hash === "#about") {
    showBio(true);
    bio.scrollIntoView();
  }
});

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const toggle = document.getElementById("motion");
const clips = Array.from(document.querySelectorAll("#projects .view video, #projects .mini video"));
const covers = document.querySelectorAll(".preview img[data-motion]");
const tasks = document.getElementById("task-list");
const experience = document.getElementById("experience");

function openLinkedExperience() {
  if (location.hash === "#experience") experience.open = true;
}
openLinkedExperience();
window.addEventListener("hashchange", openLinkedExperience);

for (const cover of covers) {
  cover.dataset.still = cover.getAttribute("src");
  cover.addEventListener("error", () => {
    if (cover.getAttribute("src") === cover.dataset.motion) cover.src = cover.dataset.still;
  });
}
const viewer = document.getElementById("clip-viewer");
const player = viewer.querySelector("video");
let enabled = !motion.matches && !navigator.connection?.saveData;

function syncPlayback() {
  toggle.dataset.paused = String(!enabled);
  toggle.textContent = enabled ? "Pause videos" : "Play videos";
  for (const cover of covers) {
    const animate = enabled && !viewer.open && cover.getClientRects().length;
    const src = animate ? cover.dataset.motion : cover.dataset.still;
    if (cover.getAttribute("src") !== src) cover.src = src;
  }
  for (const clip of clips) {
    const folded = !tasks.open && tasks.contains(clip);
    if (!enabled || document.hidden || viewer.open || folded || !clip.getClientRects().length) {
      clip.pause();
    } else if (clip.paused) {
      clip.muted = true;
      clip.play().catch(error => {
        // A browser can block autoplay. Keep both the poster and manual play available.
        if (error.name === "NotAllowedError" && !document.hidden && !viewer.open && clips.every(v => v.paused)) {
          enabled = false;
          syncPlayback();
        }
      });
    }
  }
}
toggle.addEventListener("click", () => {
  enabled = !enabled;
  syncPlayback();
});
tasks.addEventListener("toggle", syncPlayback);
window.addEventListener("pageshow", syncPlayback);
if (typeof viewer.showModal === "function") {
  for (const link of document.querySelectorAll("#robosyn .view")) {
    const caption = link.nextElementSibling;
    const title = caption.firstChild.textContent.trim();
    link.setAttribute("aria-label", "Play " + title + " clip");
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const clip = link.querySelector("video");
      document.getElementById("clip-name").textContent =
        title + (caption.querySelector(".attempt") ? " · Unsuccessful attempt" : "");
      document.getElementById("recording-link").href = link.href;
      player.poster = clip.poster;
      player.src = clip.src;
      viewer.showModal();
      syncPlayback();
      player.play().catch(() => {}); // Native controls remain available.
    });
  }
  viewer.querySelector("button").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
  viewer.addEventListener("close", () => {
    player.pause();
    player.removeAttribute("src");
    player.load();
    syncPlayback();
  });
}
window.addEventListener("hashchange", syncPlayback);
document.addEventListener("visibilitychange", syncPlayback);
motion.addEventListener("change", () => {
  enabled = !motion.matches;
  syncPlayback();
});
toggle.hidden = false;
syncPlayback();
