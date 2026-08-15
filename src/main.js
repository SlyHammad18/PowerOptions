import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";

const ACTIONS = [
  {
    id: "poweroff",
    label: "Shut down",
    desc: "Power off the machine",
    cmd: "systemctl poweroff",
    key: "s",
    kbd: "S",
    icon: "power",
    danger: true,
  },
  {
    id: "reboot",
    label: "Restart",
    desc: "Reboot the machine",
    cmd: "systemctl reboot",
    key: "r",
    kbd: "R",
    icon: "arrows-clockwise",
    danger: true,
  },
  {
    id: "suspend",
    label: "Suspend",
    desc: "Sleep, keep state in RAM",
    cmd: "systemctl suspend",
    key: "u",
    kbd: "U",
    icon: "moon-stars",
  },
  {
    id: "hibernate",
    label: "Hibernate",
    desc: "Sleep, write state to disk",
    cmd: "systemctl hibernate",
    key: "h",
    kbd: "H",
    icon: "bed",
  },
  {
    id: "logout",
    label: "Log out",
    desc: "End your session",
    cmd: "gnome-session-quit --no-prompt",
    key: "o",
    kbd: "O",
    icon: "sign-out",
  },
  {
    id: "lock",
    label: "Lock screen",
    desc: "Lock the session",
    cmd: "loginctl lock-session",
    key: "l",
    kbd: "L",
    icon: "lock-simple",
  },
];

const ICON_PATHS = {
  power: "M120,128V48a8,8,0,0,1,16,0v80a8,8,0,0,1-16,0Zm60.37-78.7a8,8,0,0,0-8.74,13.4C194.74,77.77,208,101.57,208,128a80,80,0,0,1-160,0c0-26.43,13.26-50.23,36.37-65.3a8,8,0,0,0-8.74-13.4C47.9,67.38,32,96.06,32,128a96,96,0,0,0,192,0C224,96.06,208.1,67.38,180.37,49.3Z",
  "arrows-clockwise": "M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h28.69L182.06,73.37a79.56,79.56,0,0,0-56.13-23.43h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27a96,96,0,0,1,135,.79L208,76.69V48a8,8,0,0,1,16,0ZM186.41,183.29a80,80,0,0,1-112.47-.66L59.31,168H88a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V179.31l14.63,14.63A95.43,95.43,0,0,0,130,222.06h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z",
  "moon-stars": "M240,96a8,8,0,0,1-8,8H216v16a8,8,0,0,1-16,0V104H184a8,8,0,0,1,0-16h16V72a8,8,0,0,1,16,0V88h16A8,8,0,0,1,240,96ZM144,56h8v8a8,8,0,0,0,16,0V56h8a8,8,0,0,0,0-16h-8V32a8,8,0,0,0-16,0v8h-8a8,8,0,0,0,0,16Zm72.77,97a8,8,0,0,1,1.43,8A96,96,0,1,1,95.07,37.8a8,8,0,0,1,10.6,9.06A88.07,88.07,0,0,0,209.14,150.33,8,8,0,0,1,216.77,153Zm-19.39,14.88c-1.79.09-3.59.14-5.38.14A104.11,104.11,0,0,1,88,64c0-1.79,0-3.59.14-5.38A80,80,0,1,0,197.38,167.86Z",
  bed: "M216,72H32V48a8,8,0,0,0-16,0V208a8,8,0,0,0,16,0V176H240v32a8,8,0,0,0,16,0V112A40,40,0,0,0,216,72ZM32,88h72v72H32Zm88,72V88h96a24,24,0,0,1,24,24v48Z",
  "sign-out": "M120,216a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H56V208h56A8,8,0,0,1,120,216Zm109.66-93.66-40-40a8,8,0,0,0-11.32,11.32L204.69,120H112a8,8,0,0,0,0,16h92.69l-26.35,26.34a8,8,0,0,0,11.32,11.32l40-40A8,8,0,0,0,229.66,122.34Z",
  "lock-simple": "M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z",
};

const DISTRO_ICONS = {
  debian: "debian-logo.svg",
  ubuntu: "ubuntu.svg",
  fedora: "fedora.svg",
  arch: "arch.svg",
  linuxmint: "linuxmint.svg",
  opensuse: "opensuse.svg",
  pop: "popos.svg",
  manjaro: "manjaro.svg",
  nixos: "nixos.svg",
  kali: "kali.svg",
  zorin: "zorin.svg",
};

const DISTRO_ACCENTS = {
  debian: "#d70a53",
  ubuntu: "#e95420",
  fedora: "#3c6eb4",
  arch: "#1793d1",
  linuxmint: "#87cf3e",
  opensuse: "#73ba25",
  pop: "#48a9c5",
  manjaro: "#35bf5c",
  nixos: "#7ebae4",
  kali: "#557c94",
  zorin: "#15a6f0",
};

const state = {
  info: null,
  pendingAction: null,
  countdownTimer: null,
  countdownLeft: 5,
  modalOpen: false,
  busy: false,
};

const $ = (id) => document.getElementById(id);

function setStatus(text, tone = "idle") {
  $("status-text").textContent = text;
  const dot = $("status-dot");
  dot.classList.remove("bg-zinc-600", "bg-accent", "bg-emerald-500", "bg-rose-500");
  if (tone === "busy") dot.classList.add("bg-accent");
  else if (tone === "ok") dot.classList.add("bg-emerald-500");
  else if (tone === "error") dot.classList.add("bg-rose-500");
  else dot.classList.add("bg-zinc-600");
}

function buildGrid() {
  const grid = $("action-grid");
  grid.innerHTML = "";

  ACTIONS.forEach((action, i) => {
    const card = document.createElement("button");
    card.className = "action-card text-left";
    card.type = "button";
    card.dataset.action = action.id;
    card.dataset.danger = String(!!action.danger);
    card.style.animationDelay = `${i * 55}ms`;
    card.setAttribute("aria-label", `${action.label}, shortcut ${action.kbd}`);

    card.innerHTML = `
      <div class="action-icon">
        <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" class="h-5 w-5">
          <path d="${ICON_PATHS[action.icon]}" />
        </svg>
      </div>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <span class="text-[13.5px] font-semibold text-primary">${action.label}</span>
        </div>
        <div class="mt-0.5 flex items-center gap-2">
          <span class="cmd truncate font-mono text-[10.5px] text-muted">${action.cmd}</span>
        </div>
      </div>
      <span class="kbd">${action.kbd}</span>
    `;

    card.addEventListener("click", () => requestAction(action));
    grid.appendChild(card);
  });
}

function setAccent(hex) {
  const root = document.documentElement;
  root.style.setProperty("--color-accent", hex);
  // derive a hover variant by lightening
  const lightened = lighten(hex, 18);
  root.style.setProperty("--color-accent-hover", lightened);
  root.style.setProperty("--color-accent-soft", hexToRgba(hex, 0.14));
}

function lighten(hex, percent) {
  const [r, g, b] = hexToRgb(hex);
  const f = (c) => Math.round(c + (255 - c) * (percent / 100));
  return rgbToHex(f(r), f(g), f(b));
}

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function hexToRgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("");
}

function formatSysLine(info) {
  const parts = [];
  if (info.kernel) parts.push(`kernel ${info.kernel}`);
  if (info.hostname) parts.push(info.hostname);
  if (info.uptime) parts.push(`up ${info.uptime}`);
  return parts.join("  ·  ");
}

async function loadSystem() {
  try {
    const info = await invoke("system_info");
    state.info = info;

    $("distro-name").textContent = info.prettyName || info.distro || "Linux";
    $("sys-line").textContent = formatSysLine(info);

    const id = (info.distroId || "").toLowerCase();
    const logo = DISTRO_ICONS[id] || "tux.svg";
    $("distro-logo").src = `/distro/${logo}`;
    setAccent(DISTRO_ACCENTS[id] || "#d70a53");
    setStatus(`Connected to ${info.hostname || "host"}`, "ok");
  } catch (err) {
    $("distro-name").textContent = "Unknown system";
    setStatus(`System probe failed: ${err}`, "error");
  }
}

function requestAction(action) {
  if (state.busy) return;
  if (action.danger) {
    openModal(action);
  } else {
    executeAction(action);
  }
}

function openModal(action) {
  state.pendingAction = action;
  state.modalOpen = true;
  state.countdownLeft = 5;

  $("modal-title").textContent = `${action.label}?`;
  $("modal-desc").textContent = action.desc + ".";
  $("modal-icon-path").setAttribute("d", ICON_PATHS[action.icon]);
  $("countdown").textContent = String(state.countdownLeft);

  const modal = $("modal");
  modal.classList.remove("hidden", "pointer-events-none", "opacity-0");
  modal.classList.add("pointer-events-auto", "opacity-100");
  $("modal-card").classList.remove("-translate-y-2", "scale-[0.98]");

  state.countdownTimer = setInterval(() => {
    state.countdownLeft -= 1;
    if (state.countdownLeft <= 0) {
      closeModal();
      executeAction(action);
    } else {
      $("countdown").textContent = String(state.countdownLeft);
    }
  }, 1000);

  $("modal-confirm").focus();
}

function closeModal() {
  if (state.countdownTimer) {
    clearInterval(state.countdownTimer);
    state.countdownTimer = null;
  }
  state.modalOpen = false;
  state.pendingAction = null;

  const modal = $("modal");
  modal.classList.add("hidden", "pointer-events-none", "opacity-0");
  modal.classList.remove("pointer-events-auto", "opacity-100");
  $("modal-card").classList.add("-translate-y-2", "scale-[0.98]");
}

async function executeAction(action) {
  if (state.busy) return;
  state.busy = true;
  closeModal();
  setStatus(`${action.label}...`, "busy");

  try {
    await invoke("power_action", { action: action.id });
    setStatus(`${action.label} issued`, "ok");
    // Non-fatal actions (lock) return; the rest usually take the machine down.
  } catch (err) {
    setStatus(`${action.label} failed: ${err}`, "error");
  } finally {
    state.busy = false;
  }
}

function handleKeydown(e) {
  const key = e.key.toLowerCase();

  if (state.modalOpen) {
    if (key === "escape") {
      e.preventDefault();
      closeModal();
      setStatus("Cancelled");
    } else if (key === "enter") {
      e.preventDefault();
      const action = state.pendingAction;
      closeModal();
      if (action) executeAction(action);
    }
    return;
  }

  const action = ACTIONS.find((a) => a.key === key);
  if (action) {
    e.preventDefault();
    requestAction(action);
  }
}

function setupWindowControls() {
  const win = getCurrentWindow();
  $("minimize-btn").addEventListener("click", () => win.minimize());
  $("close-btn").addEventListener("click", () => win.close());
}

$("modal-cancel").addEventListener("click", () => {
  closeModal();
  setStatus("Cancelled");
});

$("modal-confirm").addEventListener("click", () => {
  const action = state.pendingAction;
  closeModal();
  if (action) executeAction(action);
});

buildGrid();
setupWindowControls();
window.addEventListener("keydown", handleKeydown);
loadSystem();
