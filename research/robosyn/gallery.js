const gallery = document.querySelector(".field-gallery");
const photos = Array.from(gallery.querySelectorAll(".field-images img"));
const position = gallery.querySelector(".photo-position");
const caption = gallery.querySelector(".photo-name");
let currentPhoto = 0;

for (const button of gallery.querySelectorAll("[data-step]")) {
  button.addEventListener("click", () => {
    photos[currentPhoto].hidden = true;
    currentPhoto = (currentPhoto + Number(button.dataset.step) + photos.length) % photos.length;
    const photo = photos[currentPhoto];
    photo.hidden = false;
    caption.textContent = photo.dataset.caption;
    position.textContent = [currentPhoto + 1, photos.length]
      .map(number => String(number).padStart(2, "0"))
      .join(" / ");
  });
}

position.hidden = false;
gallery.querySelector(".photo-controls").hidden = false;

const previews = [...document.querySelectorAll(".previews video")];
const motionButton = document.getElementById("motion");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const film = document.querySelector("#demo video");
const zh = document.documentElement.lang.startsWith("zh");
let enabled = !reducedMotion.matches && !navigator.connection?.saveData;

function syncPreviews() {
  const play = enabled && !document.hidden && film.paused;
  for (const clip of previews) {
    if (!play) clip.pause();
    else if (clip.paused) {
      clip.muted = true;
      clip.play().catch(error => {
        if (error.name === "NotAllowedError" && previews.every(video => video.paused)) {
          enabled = false;
          syncPreviews();
        }
      });
    }
  }
  motionButton.dataset.paused = String(!play);
  motionButton.textContent = play
    ? (zh ? "暂停预览" : "Pause previews")
    : (zh ? "播放预览" : "Play previews");
}
// A partial response can fail before the video decoder gets the MP4 header.
// Retry only the affected short preview as a complete file, at most twice.
for (const clip of previews) {
  clip.addEventListener("error", async () => {
    const source = new URL(clip.src);
    for (let attempt = 1; attempt <= 2; attempt++) {
      source.searchParams.set("retry", attempt);
      try {
        const response = await fetch(source, { cache: "no-store" });
        if (response.status !== 200) continue;
        const file = await response.blob();
        if (!file.size || !file.type.startsWith("video/")) continue;
        clip.src = URL.createObjectURL(file);
        syncPreviews();
        return;
      } catch {
        // Keep the poster and the link to the task if the network is offline.
      }
    }
  }, { once: true });
}
motionButton.addEventListener("click", () => {
  enabled = motionButton.dataset.paused === "true";
  if (enabled) film.pause();
  syncPreviews();
});
reducedMotion.addEventListener("change", () => {
  enabled = !reducedMotion.matches;
  syncPreviews();
});
film.addEventListener("play", syncPreviews);
film.addEventListener("pause", syncPreviews);
document.addEventListener("visibilitychange", syncPreviews);
window.addEventListener("pageshow", syncPreviews);
motionButton.hidden = false;
syncPreviews();
