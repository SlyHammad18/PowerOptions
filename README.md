# Power Options

A frameless, dark-mode desktop utility for Linux laptops that puts every power
action one click — or one key — away. Shut down, restart, suspend, hibernate,
log out, or lock your session without hunting through GNOME's settings.

![Tauri 2](https://img.shields.io/badge/Tauri-2-purple) ![Tailwind v4](https://img.shields.io/badge/Tailwind-v4-38bdf8) ![License: MIT](https://img.shields.io/badge/License-MIT-green)

## Features

- **Six power actions** — Shut down, Restart, Suspend, Hibernate, Log out, Lock screen
- **In-app keyboard shortcuts** — `S R U H O L`, plus `Esc`/`Enter` for the confirm dialog
- **Confirm modal with countdown** — destructive actions (shut down / restart) require
  explicit confirmation with a 5-second auto-fire countdown
- **Distro-aware branding** — detects your distro from `/etc/os-release` and shows its
  official logo, with a matching accent color
- **Live system info** — kernel, hostname, and uptime in the header
- **Frameless window** — custom drag header with ghost minimize/close controls
- **No sudo required** — polkit grants active-session users `systemctl` power actions

## Keyboard shortcuts

Shortcuts work while the window is focused.

| Key | Action |
|---|---|
| `S` | Shut down |
| `R` | Restart |
| `U` | Suspend |
| `H` | Hibernate |
| `O` | Log out |
| `L` | Lock screen |
| `Esc` | Cancel the confirm dialog |
| `Enter` | Confirm the pending destructive action |

## Install

Grab the `.deb` from the [Releases page](https://github.com/SlyHammad18/PowerOptions/releases):

```bash
sudo dpkg -i power-options_0.1.0_amd64.deb
```

Or build it yourself (see below).

## Build from source

### Prerequisites

- **Node.js 20+** and **npm**
- **Rust** stable toolchain
- **Tauri system dependencies** — on Debian/Ubuntu:

```bash
sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file \
  libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
```

### Run in development

```bash
npm install
npm run tauri dev
```

### Build a release `.deb`

```bash
npm run tauri build -- --bundles deb
```

The package lands at `src-tauri/target/release/bundle/deb/`.

## How it works

- The Rust backend (`src-tauri/src/lib.rs`) exposes two commands:
  - `system_info` — reads `/etc/os-release`, `uname -r`, `hostname`, and `/proc/uptime`
  - `power_action` — dispatches to `systemctl poweroff/reboot/suspend/hibernate`,
    `loginctl lock-session`, or `gnome-session-quit` (with a `loginctl terminate-session`
    fallback) for log out
- No elevated privileges are needed: polkit allows active-session users to run these
  `systemctl` power actions without a password
- The frontend is vanilla JS + Tailwind v4; action icons are inline SVGs so they inherit
  the theme colors and stay visible on the dark panels
- A bundled set of official distro logos (`src/public/distro/`) maps
  `/etc/os-release` `ID` values (Debian, Ubuntu, Fedora, Arch, and more) to the right icon

## Project structure

```
PowerOptions/
├── src/                  # Frontend (Vite + Tailwind v4)
│   ├── index.html        # UI markup (header, action grid, modal)
│   ├── main.js           # App logic: actions, shortcuts, IPC
│   ├── style.css         # Tailwind theme + custom styles
│   ├── assets/           # Self-hosted fonts (Space Grotesk)
│   └── public/           # Distro logos
├── src-tauri/            # Rust backend + Tauri config
│   ├── src/lib.rs        # system_info + power_action commands
│   ├── Cargo.toml
│   └── tauri.conf.json   # Window + bundle config
└── PLAN.md               # Original design plan
```

## License

[MIT](LICENSE) © 2026 SlyHammad18
