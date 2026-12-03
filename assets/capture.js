const viewer = document.getElementById("capture-viewer");
const picker = viewer.querySelector(".run-picker");
const buttons = [...picker.querySelectorAll("button[data-run]")];
const preview = viewer.querySelector("#capture-image");
const captureLink = viewer.querySelector("#capture-link");
const replayLink = viewer.querySelector("#recordings");
const captureName = viewer.querySelector("#capture-name");
const timestamp = viewer.querySelector("#capture-time");
const errorMessage = viewer.querySelector("#capture-error");
let selection = 0;

async function switchPreview(button) {
  const request = ++selection;
  errorMessage.hidden = true;
  if (button.getAttribute("aria-pressed") === "true") return;

  const image = new Image();
  image.src = button.dataset.src;
  try {
    await image.decode();
  } catch {
    if (request === selection) {
      errorMessage.textContent = errorMessage.dataset.message;
      errorMessage.hidden = false;
    }
    return;
  }
  if (request !== selection) return;

  const { run, alt, label, time } = button.dataset;
  // Resolve the existing localized link so file previews and nested Pages sites both work.
  const url = new URL(captureLink.href);
  url.searchParams.set("task", run);
  captureLink.href = url.href;
  replayLink.href = url.href;
  preview.src = image.src;
  preview.alt = alt;
  timestamp.textContent = time + " s";
  timestamp.dateTime = "PT" + time + "S";
  for (const option of buttons) option.setAttribute("aria-pressed", String(button === option));
  captureName.textContent = label;
}

for (const button of buttons) button.addEventListener("click", () => switchPreview(button));
picker.hidden = false;
