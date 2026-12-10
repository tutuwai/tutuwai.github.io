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
