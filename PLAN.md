# PowerOptions - Plan

A frameless, dark-mode desktop utility for Linux laptops that lists power
actions and applies them via keyboard shortcuts. Built for Debian 13 (trixie)
on GNOME/Wayland, distro-agnostic where possible.

## Stack

- **Tauri 2** (Rust backend) - system commands over IPC, no sudo needed
  (polkit grants active-session users `systemctl` power actions)
- **Vite** + **Tailwind v4**, vanilla JS frontend
- No OS title bar: `decorations: false` + `data-tauri-drag-region` header
  with custom window controls

## Actions & in-app shortcuts

Each action card shows its shortcut as a mono `kbd` pill. Shortcuts work while
the window is focused.

| Action | Command | Key |
|---|---|---|
| Shut down | `systemctl poweroff` | `S` |
| Restart | `systemctl reboot` | `R` |
| Suspend | `systemctl suspend` | `U` |
| Hibernate | `systemctl hibernate` | `H` |
| Log out | `gnome-session-quit --no-prompt` (fallback `loginctl terminate-session`) | `O` |
| Lock screen | `loginctl lock-session` | `L` |

- Destructive actions (shut down / restart) open a confirm modal with a
  countdown; `Esc` cancels, `Enter` confirms
- `systemctl cancel` is exposed to abort a scheduled power-off
- In-app status / toast shows the result of each action

## Design

- Dials: VARIANCE 6 / MOTION 5 / DENSITY 5
- Palette: near-black neutral base (no pure black), single **Debian red**
  accent (#D70A53) on focus rings, active states, and the shut-down primary
- Type: Space Grotesk (display) + JetBrains Mono (kbd hints + system data),
  both self-hosted
- Layout: custom drag header with official Debian swirl + live system info
  (distro, kernel, hostname, uptime), responsive action-card grid, status bar
- Signature: Debian swirl + mono shortcut pills on every card; dark cockpit
  panels with inner borders (no neon glows)
- Distro detection maps `/etc/os-release` ID to a bundled official icon set
  (Debian primary, plus common distros)

## Files

- `src/index.html`, `src/main.js`, `src/style.css` - frontend
- `src/assets/` - fonts + distro logo SVGs
- `src-tauri/` - Rust backend + Tauri config
- `PLAN.md` - this file

## Tasks

1. Write `PLAN.md`
2. Scaffold Vite + Tailwind v4 + `src-tauri` (decorations: false)
3. Backend commands: power actions + system info + cancel
4. Assets: Space Grotesk + Debian logo SVG + distro icons
5. Layout & frameless header (drag region, window controls, live info)
6. Action grid: 6 cards with icons + kbd pills
7. Confirm modal + status/toast + `systemctl cancel`
8. Keyboard shortcuts (`S/R/U/H/O/L`, `Esc/Enter`)
9. Polish + reduced motion + contrast audit
10. Screenshot verification via `describe_image`, iterate

## Verification

Launch the app, capture the window with `gnome-screenshot`, verify the UI with
`describe_image`, and iterate until clean.
