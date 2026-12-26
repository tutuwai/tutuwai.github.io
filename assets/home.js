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
const clips = Array.from(document.querySelectorAll("#projects .mini video"));
const covers = document.querySelectorAll("#projects img[data-motion]");
const tasks = document.getElementById("task-list");
const experience = document.getElementById("experience");

function openLinkedSection() {
  if (location.hash === "#all-tasks") {
    tasks.open = true;
    document.getElementById("robosyn").scrollIntoView();
  }
  if (location.hash === "#experience") experience.open = true;
}
openLinkedSection();
window.addEventListener("hashchange", openLinkedSection);

const viewer = document.getElementById("clip-viewer");
const player = viewer.querySelector("video");
let enabled = !motion.matches && !navigator.connection?.saveData;

function syncPlayback() {
  toggle.dataset.paused = String(!enabled);
  toggle.textContent = enabled ? "Pause videos" : "Play videos";
  for (const cover of covers) {
    const folded = !tasks.open && tasks.contains(cover);
    animatePreview(cover, enabled && !viewer.open && !folded && cover.getClientRects().length);
  }
  for (const clip of clips) {
    if (!enabled || document.hidden || viewer.open || !clip.getClientRects().length) {
      clip.pause();
    } else if (clip.paused) {
      clip.muted = true;
      clip.play().catch(() => {}); // Autoplay policy only affects the video.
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
  const alternate = document.getElementById("alternate-run");
  const save = document.getElementById("save-gif");
  const replay = document.getElementById("recording-link");
  const playback = robotPlayer(player, () => {
    if (save.hidden) return playTask(false);
    player.hidden = true;
    viewer.querySelector(".gif-fallback").hidden = false;
    viewer.querySelector(".gif-fallback").src = save.href;
  });
  function playTask(angled) {
    player.hidden = false;
    viewer.querySelector(".gif-fallback").hidden = true;
    alternate.textContent = angled ? "Three camera views" : "Angled layout";
    alternate.setAttribute("aria-pressed", String(angled));
    save.hidden = replay.hidden = angled;
    const task = new URL(replay.href).searchParams.get("task");
    document.getElementById("clip-meta").textContent = angled ? "2.5×" : taskPolicy(task) + " · 4×";
    const file = angled ? "./assets/project/previews/table" : save.href.replace(/\.gif$/, "");
    playback.load(file + ".mp4", file + ".jpg", () => viewer.open);
  }
  alternate.addEventListener("click", () => playTask(!save.hidden));
  for (const link of document.querySelectorAll("#robosyn .view")) {
    const title = link.nextElementSibling.firstChild.textContent.trim();
    link.setAttribute("aria-label", "Play " + title + " clip");
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const task = new URL(link.href).searchParams.get("task");
      document.getElementById("clip-name").textContent = title;
      player.setAttribute("aria-label", title);
      replay.href = link.href;
      save.href = "./assets/project/robosyn/" + task + ".gif";
      alternate.hidden = task !== "table";
      viewer.showModal();
      syncPlayback();
      playTask(false);
    });
  }
  viewer.querySelector(".row button").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
  viewer.addEventListener("close", () => {
    playback.clear();
    viewer.querySelector(".gif-fallback").removeAttribute("src");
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
