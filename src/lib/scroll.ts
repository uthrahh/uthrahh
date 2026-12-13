import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

/** Jump to a section by id, through the smoother when it is running. `offset` leaves room above it (px). */
export function scrollToId(id: string, offset = 0) {
  const el = document.getElementById(id);
  if (!el) return;
  const smoother = ScrollSmoother.get();
  if (smoother) {
    smoother.scrollTo(el, true, `top ${offset}px`);
  } else {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior: "smooth" });
  }
}

/** Current scroll position, smoothed or native. */
export function getScrollY() {
  const smoother = ScrollSmoother.get();
  return smoother ? smoother.scrollTop() : window.scrollY;
}

/** Event Missions listens for: open the "build something" choice. */
export const OPEN_BUILD = "missions:build";

/** Take a would-be client straight to the project choice in Work with me, already open. */
export function openBuildBrief() {
  const section = document.getElementById("missions");
  const wasOpen = section?.dataset.open === "build";
  window.dispatchEvent(new Event(OPEN_BUILD));
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    ScrollTrigger.removeEventListener("refresh", afterRefresh);
    scrollToId("missions", 72);
  };
  // Opening the panel makes the page taller, and the ScrollTrigger refresh that
  // follows cancels any smooth scroll already under way, so wait for it.
  const afterRefresh = () => window.setTimeout(go, 250);
  if (wasOpen) {
    window.setTimeout(go, 60);
  } else {
    ScrollTrigger.addEventListener("refresh", afterRefresh);
    window.setTimeout(go, 1500); // in case no refresh comes
  }
}
