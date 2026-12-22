import { initNetwork } from "./network";
import { initAvatar } from "./avatar";
import { initInteractions } from "./interactions";
import { initTerminal } from "./terminal";

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

initInteractions(reduced);
initTerminal();

const net = document.getElementById("network") as HTMLCanvasElement | null;
const avatar = document.getElementById("avatar") as HTMLCanvasElement | null;
// Let the hero text paint first; the canvases are decoration.
const idle = (fn: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 600 }) : setTimeout(fn, 120));
idle(() => {
  if (net) initNetwork(net, reduced);
  if (avatar) initAvatar(avatar, reduced);
});
