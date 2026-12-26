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

const examples = document.querySelectorAll(".case-strip [data-motion]");
const motionButton = document.getElementById("motion");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const zh = document.documentElement.lang.startsWith("zh");
let enabled = !reducedMotion.matches && !navigator.connection?.saveData;
let ready = !("IntersectionObserver" in window);

function syncPreviews() {
  for (const image of examples) animatePreview(image, enabled && ready);
  motionButton.dataset.paused = String(!enabled);
  motionButton.textContent = enabled
    ? (zh ? "暂停动图" : "Pause clips")
    : (zh ? "播放动图" : "Play clips");
}
if (!ready) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    ready = true;
    observer.disconnect();
    syncPreviews();
  }, { rootMargin: "100px" });
  observer.observe(document.querySelector(".case-strip"));
}
motionButton.addEventListener("click", () => {
  enabled = !enabled;
  syncPreviews();
});
reducedMotion.addEventListener("change", () => {
  enabled = !reducedMotion.matches && !navigator.connection?.saveData;
  syncPreviews();
});
motionButton.hidden = false;
syncPreviews();
