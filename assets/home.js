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
const clips = Array.from(document.querySelectorAll("#projects video"));
let enabled = !motion.matches && !navigator.connection?.saveData;
function updateButton() {
  const playing = clips.some((clip) => !clip.paused);
  toggle.dataset.paused = String(!playing);
  toggle.textContent = playing ? "Pause videos" : "Play videos";
}
function syncPlayback() {
  for (const clip of clips) {
    if (!enabled || document.hidden) {
      clip.pause();
    } else {
      clip.muted = true;
      clip.play().catch(updateButton);
    }
  }
  updateButton();
}
for (const clip of clips) {
  clip.addEventListener("play", updateButton);
  clip.addEventListener("pause", updateButton);
}
toggle.addEventListener("click", () => {
  enabled = clips.every((clip) => clip.paused);
  syncPlayback();
});
document.addEventListener("visibilitychange", syncPlayback);
motion.addEventListener("change", () => {
  enabled = !motion.matches;
  syncPlayback();
});
toggle.hidden = false;
syncPlayback();
