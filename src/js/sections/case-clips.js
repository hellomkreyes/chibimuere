/*
 * Case study clips: a short, silent recording laid over the case's screenshot
 * (`"clip": true` in content.json: an .mp4 and .webm beside the .webp shot).
 * It plays once each time the picture comes into view, on the card or in its
 * window, and again when the card is hovered or its button gets focus.
 *
 * The screenshot stays underneath, so it is what shows while the clip loads,
 * without JS, and whenever motion is off (no clip is downloaded then).
 * Clips stay under 5 seconds and never loop.
 */
import "../../styles/case-clips.css"; // loads with this module, not on the first visit
import { motionEnabled, onMotionChange } from "../motion.js";

const VISIBLE = 0.6;

export default function initCaseClips(section) {
  const clips = [...section.querySelectorAll("img[data-clip]")].map(createClip);
  if (!clips.length) return;

  const byImage = new Map(clips.map((clip) => [clip.image, clip]));
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ target, intersectionRatio }) => {
        const clip = byImage.get(target);
        if (intersectionRatio >= VISIBLE) clip.play();
        else if (intersectionRatio === 0) clip.reset();
      }),
    { threshold: [0, VISIBLE] },
  );
  clips.forEach(({ image }) => observer.observe(image));

  onMotionChange(() => clips.forEach((clip) => clip.reset()));
}

function createClip(image) {
  let video = null;

  const build = () => {
    video = document.createElement("video");
    video.className = "shot-clip";
    video.muted = true;
    video.playsInline = true;
    video.setAttribute("aria-hidden", "true"); // the image keeps the description
    for (const type of ["mp4", "webm"]) {
      const source = document.createElement("source");
      source.src = image.src.replace(/webp$/, type);
      source.type = `video/${type}`;
      video.append(source);
    }
    image.after(video);
  };

  const play = () => {
    if (!motionEnabled()) return;
    if (!video) build();
    if (video.ended) video.currentTime = 0;
    // Refused in low power mode, for example: the screenshot simply stays.
    video.play().catch(() => {});
  };

  const reset = () => {
    video?.remove();
    video = null;
  };

  const card = image.closest(".case-card");
  card?.addEventListener("pointerenter", play);
  card?.addEventListener("focusin", play);

  return { image, play, reset };
}
