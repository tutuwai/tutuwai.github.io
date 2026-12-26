(() => {
  const byId = id => document.getElementById(id);
  const video = byId("task-video");
  const media = new URL(".", video.src);
  const select = byId("replay-task");
  const links = Array.from(document.querySelectorAll("#competition-tasks [data-task]"));
  const download = byId("save-gif");
  const fallback = byId("task-fallback");
  const controls = document.querySelector(".playbar");
  const play = byId("play-task");
  const frame = byId("frame");
  const clock = byId("frame-time");
  const expand = byId("expand-video");
  const film = document.querySelector("#demo video");
  const zh = document.documentElement.lang.startsWith("zh");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const fps = 20; // Every MP4 uses the same time base as the slide animations.
  let active;
  let inView = false;
  let wantsPlay = !reduced.matches && !navigator.connection?.saveData;

  const player = robotPlayer(video, () => {
    video.hidden = controls.hidden = true;
    fallback.src = download.href;
    fallback.hidden = false;
  });
  function shouldPlay() {
    return wantsPlay && inView && !document.hidden && film.paused && !video.hidden;
  }
  function sync() {
    if (shouldPlay()) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }
  function toggle() {
    wantsPlay = video.paused;
    if (wantsPlay) film.pause();
    sync();
  }
  function updateButton() {
    const label = video.paused ? (zh ? "播放" : "Play") : (zh ? "暂停" : "Pause");
    play.dataset.playing = String(!video.paused);
    play.setAttribute("aria-label", label);
    play.title = label;
  }
  function currentFrame() {
    return Math.min(Number(frame.max), Math.floor(video.currentTime * fps + 0.0001));
  }
  function updateFrame() {
    const number = currentFrame();
    frame.value = number;
    const time = (number / fps).toFixed(2) + " s";
    clock.textContent = time;
    frame.setAttribute("aria-valuetext", (zh ? "第 " + (number + 1) + " 帧" : "Frame " + (number + 1)) + ", " + time);
  }
  function seek(number) {
    wantsPlay = false;
    video.pause();
    const target = Math.max(0, Math.min(Number(frame.max), number));
    player.seek((target + 0.1) / fps);
    updateFrame();
  }
  function choose(key, userInitiated = false) {
    const link = links.find(item => item.dataset.task === key) || links.find(item => item.dataset.task === "basket");
    active = select.value = link.dataset.task;
    if (userInitiated) {
      const url = new URL(location.href);
      url.searchParams.set("task", active);
      url.hash = "recordings";
      history.replaceState(null, "", url);
      syncLanguageLink();
    }
    for (const item of links) {
      if (item === link) item.setAttribute("aria-current", "true");
      else item.removeAttribute("aria-current");
    }
    const name = link.lastChild.textContent.trim();
    video.setAttribute("aria-label", name);
    fallback.alt = name;
    byId("run-result").textContent = taskPolicy(active) + (zh ? " · 成功回合 · 4 倍速" : " · Successful run · 4×");
    download.href = new URL(active + ".gif", media);
    video.hidden = controls.hidden = false;
    fallback.hidden = true;
    fallback.removeAttribute("src");
    video.controls = false;
    frame.max = 1;
    frame.disabled = true;
    player.load(new URL(active + ".mp4", media), new URL(active + ".jpg", media), shouldPlay);
    updateFrame();
    updateButton();
  }
  function fromURL() {
    const requested = new URL(location.href).searchParams.get("task") || "basket";
    if (requested !== active) choose(requested);
  }
  for (const link of links) {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      choose(link.dataset.task, true);
    });
  }
  select.addEventListener("change", () => choose(select.value, true));
  for (const button of document.querySelectorAll("[data-jump]")) {
    button.addEventListener("click", () => {
      const n = (select.selectedIndex + Number(button.dataset.jump) + links.length) % links.length;
      choose(links[n].dataset.task, true);
    });
  }

  video.addEventListener("loadedmetadata", () => {
    frame.max = Math.max(0, Math.round(video.duration * fps) - 1);
    frame.disabled = false;
    updateFrame();
  });
  video.addEventListener("play", updateButton);
  video.addEventListener("pause", updateButton);
  video.addEventListener("timeupdate", updateFrame);
  video.addEventListener("seeked", updateFrame);
  video.addEventListener("click", () => { if (!video.controls) toggle(); });
  play.addEventListener("click", toggle);
  frame.addEventListener("input", () => seek(Number(frame.value)));
  byId("previous-frame").addEventListener("click", () => seek(currentFrame() - 1));
  byId("next-frame").addEventListener("click", () => seek(currentFrame() + 1));
  expand.hidden = !document.fullscreenEnabled && !video.webkitEnterFullscreen;
  expand.addEventListener("click", () => {
    if (document.fullscreenEnabled) video.requestFullscreen().catch(() => {});
    else video.webkitEnterFullscreen?.();
  });
  document.addEventListener("fullscreenchange", () => {
    if (video.controls) wantsPlay = !video.paused;
    video.controls = document.fullscreenElement === video;
  });
  reduced.addEventListener("change", () => {
    wantsPlay = !reduced.matches && !navigator.connection?.saveData;
    sync();
  });
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("popstate", fromURL);
  window.addEventListener("pageshow", sync);
  film.addEventListener("play", sync);
  film.addEventListener("pause", sync);
  fromURL();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    }).observe(video);
  } else {
    inView = true;
    sync();
  }
})();
