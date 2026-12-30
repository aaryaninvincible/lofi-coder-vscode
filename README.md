# LoFi Coder VS Code Extension

**LoFi Coder** is a lightweight, premium music streaming player built directly into VS Code. Focus on your coding sessions with curated lo-fi hip-hop beats, soothing ambient environments, and concentration-heavy classical tracks—no need to switch to external apps.

---

## Where to start

Launch an Extension Development Host and test playback while switching editors. Check the settings section before packaging a build for the Marketplace.

## Features

- **Activity Bar Panel**: A gorgeous dark glassmorphic media player loaded in the sidebar. Includes a live audio-oscillating visualizer.
- **Curated Genres**: Quick buttons to toggle between **Lo-Fi** (Lofi Girl Study & Sleep), **Ambient** (Space music and Kyoto rain), and **Classical** (Concentration piano).
- **Background Playback**: Retains playback state and keeps playing music smoothly in the background when the sidebar panel is closed or hidden.
- **Status Bar Integration**: Direct play/pause/skip status indicators at the bottom of the editor. Displays the currently playing track name and volume level.
- **QuickPick Command Menu**: Full keyboard access. Run `LoFi Coder: Open Music Menu` (click the status bar) to pause, skip, change genres, or adjust volume from the VS Code command palette.
- **Custom Streams & Local Playback**:
  - Paste any YouTube URL or Video ID to add your favorite songs/livestreams.
  - Load local files (`.mp3`, `.wav`, `.ogg`, etc.) directly from your computer. Custom tracks persist across VS Code restarts.
- **Lightweight Design**: Plays audio off-screen in a hidden browser context. YouTube stream qualities default to `tiny` to minimize background CPU and bandwidth consumption.

---

## Settings Configuration

You can customize **LoFi Coder** by going to `File > Preferences > Settings` (or `Ctrl+,` / `Cmd+,`) and searching for `lofiCoder`:

- `lofiCoder.autoPlay`: Set to `true` to start playing music automatically when VS Code launches (Default: `false`).
- `lofiCoder.defaultGenre`: Choose the default music style on startup (`lofi`, `ambient`, `classical`, Default: `lofi`).
- `lofiCoder.volume`: Default volume level from `0` to `100` (Default: `50`).
- `lofiCoder.youtubeQuality`: Adjust quality to `tiny`, `small`, or `medium` to optimize network usage (Default: `tiny`).

---

## How to Run & Test the Extension Locally

### Prerequisites
Make sure you have [Node.js (v16+)](https://nodejs.org) and [Git](https://git-scm.com) installed.

### Step 1: Install Dependencies
Open a terminal in the extension's root directory and install the necessary types and compiler packages:
```bash
npm install
```

### Step 2: Build and Compile
Compile the TypeScript code into the distribution `out/` directory:
```bash
npm run compile
```
You can also run `npm run watch` in a separate terminal to automatically recompile files on save.

### Step 3: Run the Extension (Development Host)
1. Open the project root folder in VS Code.
2. Press **`F5`** (or go to `Run and Debug` in the sidebar and select **`Run Extension`**).
3. This opens a new **Extension Development Host** window.
4. Click on the **LoFi Coder** icon (headphone symbol) in the Activity Bar of the new window to open the player.
5. Click **Play** and start coding!

---

## Packaging for VS Code Marketplace

To package and publish this extension on the VS Code Marketplace:

1. Install the global VS Code Extension manager CLI:
   ```bash
   npm install -g @vscode/vsce
   ```
2. Package the extension into a `.vsix` file:
   ```bash
   vsce package
   ```
3. This generates a file named `lofi-coder-1.0.0.vsix` in your root folder. You can:
   - Share this file with others, who can install it manually by dragging it into VS Code or selecting `Extensions > ... > Install from VSIX...`
   - Upload it to the [Visual Studio Marketplace Publisher Portal](https://marketplace.visualstudio.com/manage) to share it globally!
