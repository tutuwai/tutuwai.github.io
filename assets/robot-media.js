// Model used in each of the ten selected real-world recordings.
function taskPolicy(task) {
  return task === "pour" ? "Phoenix" : "π0.5";
}

// The poster is always available, including on a first visit with reduced motion.
function animatePreview(image, animate) {
  const data = image.dataset;
  if (!data.poster) {
    data.poster = image.getAttribute("src");
    image.addEventListener("error", () => {
      if (image.getAttribute("src") === data.motion && data.motion !== data.poster) {
        data.motion = data.fallback || data.poster;
        delete data.fallback;
        image.src = data.motion;
      }
    });
  }
  const next = animate ? data.motion : data.poster;
  if (image.getAttribute("src") !== next) image.src = next;
}

// Keep the streamed MP4 by default. If a proxy breaks a byte range, or
// seeking is unavailable, the same clip can be played from a complete Blob.
function robotPlayer(video, onFailure) {
  let session;
  function clear() {
    session?.cancel();
    session = null;
    video.pause();
    video.removeAttribute("src");
    video.load();
  }
  function load(source, poster, shouldPlay) {
    clear();
    const controller = new AbortController();
    const { signal } = controller;
    let blobURL;
    let fetching = false;
    let target = null;

    function tryPlay() {
      if (shouldPlay() && !document.hidden) video.play().catch(() => {});
    }
    async function recover() {
      if (signal.aborted || fetching) return;
      if (blobURL) return onFailure();
      fetching = true;
      const url = new URL(source, document.baseURI);
      for (let retry = 1; retry <= 2 && !signal.aborted; retry++) {
        try {
          url.searchParams.set("retry", retry);
          const response = await fetch(url, { cache: "no-store", signal });
          if (response.status !== 200) continue;
          const file = await response.blob();
          if (signal.aborted || !file.size || !file.type.startsWith("video/")) continue;
          blobURL = URL.createObjectURL(file);
          fetching = false;
          video.src = blobURL;
          if (target !== null) video.load();
          else tryPlay();
          return;
        } catch {
          if (signal.aborted) return;
        }
      }
      if (!signal.aborted) onFailure();
    }
    function seek(time) {
      target = time;
      if (fetching) return;
      if (!video.readyState) {
        video.preload = "metadata";
        video.load();
      } else if (!blobURL && (!video.seekable.length || video.seekable.end(0) === 0)) {
        recover();
      } else {
        video.currentTime = target;
        target = null;
      }
    }
    session = {
      seek,
      cancel() {
        controller.abort();
        if (blobURL) URL.revokeObjectURL(blobURL);
      },
    };
    video.addEventListener("error", () => { if (video.error) recover(); }, { signal });
    video.addEventListener("loadedmetadata", () => {
      if (target !== null) seek(target);
    }, { signal });
    video.poster = poster;
    video.src = source;
    tryPlay();
  }
  return { load, clear, seek: time => session?.seek(time) };
}
