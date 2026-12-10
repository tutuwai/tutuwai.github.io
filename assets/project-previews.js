const previews = [...document.querySelectorAll(".project-preview")];
const toggle = document.querySelector(".motion-toggle");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const visible = new Set();
let enabled = !reducedMotion.matches && !navigator.connection?.saveData;

function updatePreviews() {
  toggle.textContent = enabled ? toggle.dataset.pause : toggle.dataset.play;
  for (const preview of previews) {
    if (enabled && visible.has(preview)) {
      preview.play().catch(() => {});
    } else {
      preview.pause();
    }
  }
}

const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
    }
    updatePreviews();
  },
  { threshold: 0.25 },
);

for (const preview of previews) {
  observer.observe(preview);
}
toggle.addEventListener("click", () => {
  enabled = !enabled;
  updatePreviews();
});
reducedMotion.addEventListener("change", (event) => {
  enabled = !event.matches;
  updatePreviews();
});
toggle.hidden = false;
updatePreviews();
