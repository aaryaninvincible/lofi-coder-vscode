import * as vscode from 'vscode';

export function getHtmlForWebview(
  webview: vscode.Webview,
  extensionUri: vscode.Uri,
  defaultGenre: string = 'lofi',
  defaultVolume: number = 50,
  autoPlay: boolean = false
): string {
  // We can include VS Code webview resources or custom icons if needed,
  // but we'll use clean inline SVGs for compatibility and portability.
  





  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline' https://www.youtube.com https://s.ytimg.com; frame-src https://www.youtube.com; img-src https://img.youtube.com https://images.unsplash.com data:; media-src vscode-webview-resource: https: data:; connect-src https://www.youtube.com;">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>LoFi Coder Player</title>
  <style>
    :root {
      --primary: #00f0ff;
      --secondary: #8a2be2;
      --primary-glow: rgba(0, 240, 255, 0.4);
      --secondary-glow: rgba(138, 43, 226, 0.4);
      --card-bg: rgba(0, 0, 0, 0.95);
      --border-color: rgba(255, 255, 255, 0.1);
      
      /* AMOLED Black theme */
      --text: #cccccc;
      --bg: #000000;
      --hover-bg: rgba(255, 255, 255, 0.08);
      --active-bg: rgba(138, 43, 226, 0.3);
      --slider-track: rgba(255, 255, 255, 0.2);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: var(--vscode-font-family, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif);
      color: var(--text);
      background-color: var(--bg);
      padding: 14px;
      overflow-x: hidden;
    }

    /* Premium Glassmorphic Card Container */
    .player-card {
      background: var(--card-bg);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 16px;
      box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);
      display: flex;
      flex-direction: column;
      gap: 16px;
      position: relative;
      overflow: hidden;
    }

    .player-card::before {
      content: '';
      position: absolute;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle, rgba(138, 43, 226, 0.05) 0%, transparent 60%);
      pointer-events: none;
    }

    /* Album Cover / Artwork View */
    .artwork-container {
      width: 100%;
      aspect-ratio: 16/9;
      background: #0d0d13;
      border-radius: 8px;
      position: relative;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.05);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .artwork-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s ease;
    }

    .artwork-container:hover .artwork-img {
      transform: scale(1.05);
    }

    .overlay-glow {
      position: absolute;
      inset: 0;
      background: linear-gradient(to top, rgba(13, 13, 19, 0.8) 0%, rgba(13, 13, 19, 0.1) 60%, transparent 100%);
      pointer-events: none;
    }

    /* Animated CSS Waveform Visualizer */
    .visualizer-container {
      position: absolute;
      bottom: 12px;
      right: 12px;
      display: flex;
      align-items: flex-end;
      gap: 3px;
      height: 20px;
    }

    .vis-bar {
      width: 3px;
      height: 3px;
      background-color: var(--primary);
      border-radius: 3px;
      transition: height 0.1s ease;
    }

    .playing .vis-bar {
      animation: bounce 1.2s ease-in-out infinite;
    }

    .playing .vis-bar:nth-child(1) { animation-delay: 0.1s; height: 18px; }
    .playing .vis-bar:nth-child(2) { animation-delay: 0.4s; height: 12px; }
    .playing .vis-bar:nth-child(3) { animation-delay: 0.2s; height: 16px; }
    .playing .vis-bar:nth-child(4) { animation-delay: 0.6s; height: 10px; }
    .playing .vis-bar:nth-child(5) { animation-delay: 0.3s; height: 14px; }

    @keyframes bounce {
      0%, 100% { height: 3px; }
      50% { height: 20px; }
    }

    /* Track metadata details */
    .track-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .track-title {
      font-size: 14px;
      font-weight: 600;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .track-artist {
      font-size: 11px;
      color: #88889a;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .track-status {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--primary);
      font-weight: 700;
    }

    /* Controls Bar */
    .controls-container {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 20px;
    }

    .control-btn {
      background: transparent;
      border: none;
      color: var(--text);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      outline: none;
    }

    .control-btn svg {
      fill: currentColor;
    }

    .control-btn:hover {
      color: #ffffff;
      transform: scale(1.08);
    }

    .control-btn:active {
      transform: scale(0.95);
    }

    .control-btn.btn-play-pause {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
      color: #ffffff;
      box-shadow: 0 0 12px var(--primary-glow);
    }

    .control-btn.btn-play-pause:hover {
      box-shadow: 0 0 18px var(--primary-glow), 0 0 8px var(--secondary-glow);
      transform: scale(1.05);
    }

    .control-btn.btn-play-pause svg {
      fill: #ffffff;
      width: 20px;
      height: 20px;
    }

    .control-btn.btn-nav svg {
      width: 24px;
      height: 24px;
    }

    /* Volume Slider styling */
    .volume-container {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 4px;
    }

    .volume-icon {
      cursor: pointer;
      color: #88889a;
      transition: color 0.2s;
    }

    .volume-icon:hover {
      color: #ffffff;
    }

    .volume-icon svg {
      fill: currentColor;
      width: 16px;
      height: 16px;
    }

    .volume-slider {
      flex: 1;
      height: 4px;
      -webkit-appearance: none;
      background: var(--slider-track);
      outline: none;
      border-radius: 2px;
      cursor: pointer;
    }

    .volume-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: var(--primary);
      box-shadow: 0 0 4px var(--primary-glow);
      transition: transform 0.1s ease;
    }

    .volume-slider::-webkit-slider-thumb:hover {
      transform: scale(1.3);
    }

    .volume-percentage {
      font-size: 11px;
      color: #88889a;
      width: 25px;
      text-align: right;
    }

    /* Genre Selector Grid */
    .section-title {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #66667a;
      margin-bottom: 6px;
    }

    .genres-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }

    .genre-pill {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border-color);
      border-radius: 6px;
      padding: 6px 0;
      font-size: 11px;
      font-weight: 600;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s ease;
      color: var(--text);
    }

    .genre-pill:hover {
      background: var(--hover-bg);
      border-color: rgba(255, 255, 255, 0.2);
      color: #ffffff;
    }

    .genre-pill.active {
      background: var(--active-bg);
      border-color: var(--secondary);
      color: #ffffff;
      box-shadow: 0 0 8px rgba(138, 43, 226, 0.2);
    }

    /* Track List Panel */
    .tracks-panel {
      display: flex;
      flex-direction: column;
      max-height: 150px;
      overflow-y: auto;
      border-radius: 6px;
      border: 1px solid var(--border-color);
      background: rgba(0, 0, 0, 0.15);
    }

    .tracks-panel::-webkit-scrollbar {
      width: 4px;
    }
    .tracks-panel::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 2px;
    }

    .track-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 10px;
      font-size: 11px;
      cursor: pointer;
      border-bottom: 1px solid rgba(255, 255, 255, 0.03);
      transition: background 0.2s;
    }

    .track-item:last-child {
      border-bottom: none;
    }

    .track-item:hover {
      background: var(--hover-bg);
    }

    .track-item.active {
      background: rgba(0, 240, 255, 0.1);
      color: var(--primary);
      font-weight: 600;
    }

    .track-item-title {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      flex: 1;
      margin-right: 8px;
    }

    .track-item-source {
      font-size: 9px;
      color: #66667a;
      padding: 1px 4px;
      border-radius: 3px;
      background: rgba(255, 255, 255, 0.05);
    }

    /* Custom Input Collapse Drawer */
    .collapsible-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      padding: 4px 0;
      border-top: 1px solid var(--border-color);
      margin-top: 4px;
      padding-top: 10px;
    }

    .collapsible-header:hover {
      color: #ffffff;
    }

    .collapsible-header svg {
      fill: currentColor;
      width: 14px;
      height: 14px;
      transition: transform 0.2s;
    }

    .collapsible-header.collapsed svg {
      transform: rotate(-90deg);
    }

    .collapsible-content {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-top: 8px;
      transition: max-height 0.3s ease, opacity 0.3s ease;
      overflow: hidden;
    }

    .collapsible-content.collapsed {
      max-height: 0px;
      opacity: 0;
      padding-top: 0px;
      pointer-events: none;
    }

    .input-group {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .input-label {
      font-size: 10px;
      color: #88889a;
    }

    .input-row {
      display: flex;
      gap: 6px;
    }

    .text-input {
      flex: 1;
      background: rgba(0, 0, 0, 0.3);
      border: 1px solid var(--border-color);
      border-radius: 4px;
      padding: 6px 8px;
      font-size: 11px;
      color: #ffffff;
      outline: none;
    }

    .text-input:focus {
      border-color: var(--primary);
      box-shadow: 0 0 4px var(--primary-glow);
    }

    .primary-btn {
      background: var(--secondary);
      color: #ffffff;
      border: none;
      border-radius: 4px;
      padding: 6px 12px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
      outline: none;
    }

    .primary-btn:hover {
      background: #9b42f5;
    }

    .file-btn {
      background: rgba(255, 255, 255, 0.05);
      color: var(--text);
      border: 1px solid var(--border-color);
      border-radius: 4px;
      padding: 6px 12px;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: all 0.2s;
    }

    .file-btn:hover {
      background: var(--hover-bg);
      border-color: rgba(255, 255, 255, 0.2);
      color: #ffffff;
    }

    /* Youtube Player Iframe container (Hidden offscreen) */
    .yt-container {
      position: absolute;
      top: -9999px;
      left: -9999px;
      width: 1px;
      height: 1px;
      opacity: 0;
      pointer-events: none;
    }
  </style>
</head>
<body>

  <div class="player-card">
    <!-- Cover Art -->
    <div id="artworkContainer" class="artwork-container">
      <img id="trackCover" class="artwork-img" src="https://img.youtube.com/vi/jfKfPfyJRdk/0.jpg" alt="Cover Art">
      <div class="overlay-glow"></div>
      
      <!-- CSS Animated Visualizer -->
      <div id="visualizer" class="visualizer-container">
        <div class="vis-bar"></div>
        <div class="vis-bar"></div>
        <div class="vis-bar"></div>
        <div class="vis-bar"></div>
        <div class="vis-bar"></div>
      </div>
    </div>

    <!-- Metadata -->
    <div class="track-info">
      <div id="trackStatus" class="track-status">Connecting...</div>
      <div id="trackTitle" class="track-title">Lofi Girl - Relaxing Beats</div>
      <div id="trackArtist" class="track-artist">YouTube Livestream</div>
    </div>

    <!-- Controls -->
    <div class="controls-container">
      <button id="btnPrev" class="control-btn btn-nav" title="Previous Track">
        <svg viewBox="0 0 24 24"><path d="M6 6h2v12H6zm3.5 6L18 6v12z"/></svg>
      </button>
      
      <button id="btnPlayPause" class="control-btn btn-play-pause" title="Play">
        <!-- Play Icon (Default) -->
        <svg id="svgPlay" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
        <!-- Pause Icon (Hidden) -->
        <svg id="svgPause" viewBox="0 0 24 24" style="display:none;"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
      </button>
      
      <button id="btnNext" class="control-btn btn-nav" title="Next Track">
        <svg viewBox="0 0 24 24"><path d="M6 18l8.5-6L6 6zm9-12v12h2V6z"/></svg>
      </button>
    </div>

    <!-- Volume -->
    <div class="volume-container">
      <div id="volumeIcon" class="volume-icon" title="Mute/Unmute">
        <svg id="volHigh" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
        <svg id="volMuted" viewBox="0 0 24 24" style="display:none;"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.21.05-.42.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>
      </div>
      <input id="volumeSlider" class="volume-slider" type="range" min="0" max="100" value="${defaultVolume}">
      <div id="volumeText" class="volume-percentage">${defaultVolume}%</div>
    </div>

    <!-- Genre Selector -->
    <div>
      <div class="section-title">Genre</div>
      <div class="genres-grid">
        <div id="genreLofi" class="genre-pill active" onclick="setGenre('lofi')">Lo-Fi</div>
        <div id="genreAmbient" class="genre-pill" onclick="setGenre('ambient')">Ambient</div>
        <div id="genreClassical" class="genre-pill" onclick="setGenre('classical')">Classical</div>
      </div>
    </div>

    <!-- Track List -->
    <div>
      <div class="section-title">Playlist</div>
      <div id="tracksList" class="tracks-panel">
        <!-- Rendered dynamically -->
      </div>
    </div>

    <!-- Add Custom / Local -->
    <div>
      <div id="collapseHeader" class="collapsible-header collapsed">
        <span class="section-title" style="margin-bottom:0;">Custom Source / Local Files</span>
        <svg viewBox="0 0 24 24"><path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"/></svg>
      </div>
      <div id="collapseContent" class="collapsible-content collapsed">
        <div class="input-group">
          <span class="input-label">Add YouTube Stream / Track Link:</span>
          <div class="input-row">
            <input id="ytUrlInput" class="text-input" type="text" placeholder="https://www.youtube.com/watch?v=...">
            <button id="btnAddYt" class="primary-btn">Add</button>
          </div>
        </div>
        
        <div style="display:flex; justify-content:center; margin-top: 4px;">
          <button id="btnChooseLocal" class="file-btn">
            <svg style="width:14px; height:14px; fill:currentColor;" viewBox="0 0 24 24"><path d="M20 6h-8l-2-2H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-8 7H4v-2h8v2zm0-4H4V7h8v2z"/></svg>
            Choose Local Audio File
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Audio elements & YouTube Target -->
  <div class="yt-container">
    <div id="ytPlayer"></div>
  </div>
  <audio id="localPlayer" style="display:none;"></audio>

  <script>
    const vscode = acquireVsCodeApi();

    // Default tracks per genre
    const tracks = {
      lofi: [
        { id: 'lofi_girl_study', name: 'Lofi Girl - Beats to study/relax to', type: 'youtube', source: 'jfKfPfyJRdk' },
        { id: 'lofi_girl_sleep', name: 'Lofi Girl - Beats to sleep/chill to', type: 'youtube', source: 'rUxyKA_-grg' },
        { id: 'chillhop_radio', name: 'Chillhop Radio - Jazzy Lofi Beats', type: 'youtube', source: '5yx6Gygb9ps' }
      ],
      ambient: [
        { id: 'deep_space_ambient', name: 'Deep Space - Ambient Space Music', type: 'youtube', source: 'S_MO7Hdfycc' },
        { id: 'rain_kyoto', name: 'Kyoto Rain - Gentle Rainfall Sounds', type: 'youtube', source: 'mPZkdNFkNps' },
        { id: 'ocean_waves', name: 'Ocean Waves - Relaxing Water Sounds', type: 'youtube', source: 'wh38-M_S5Hw' }
      ],
      classical: [
        { id: 'classical_focus', name: 'Classical Music for Concentration', type: 'youtube', source: '4vIQON2fDWM' },
        { id: 'quiet_classical_piano', name: 'Quiet Classical Piano Study', type: 'youtube', source: '9HMIxW2Dsdg' },
        { id: 'mozart_effect', name: 'The Mozart Effect - Focus & Brain', type: 'youtube', source: 'y8K9S-69i8I' }
      ]
    };

    let activeGenre = '${defaultGenre}';
    let activeTrackIndex = 0;
    let volume = ${defaultVolume};
    let isPlaying = false;
    let isMuted = false;
    let customTracks = [];

    // YouTube API variables
    let ytPlayer = null;
    let ytReady = false;
    const localPlayer = document.getElementById('localPlayer');

    // UI elements
    const trackCover = document.getElementById('trackCover');
    const trackTitle = document.getElementById('trackTitle');
    const trackArtist = document.getElementById('trackArtist');
    const trackStatus = document.getElementById('trackStatus');
    const visualizer = document.getElementById('visualizer');
    const artworkContainer = document.getElementById('artworkContainer');
    const btnPlayPause = document.getElementById('btnPlayPause');
    const svgPlay = document.getElementById('svgPlay');
    const svgPause = document.getElementById('svgPause');
    const volumeSlider = document.getElementById('volumeSlider');
    const volumeText = document.getElementById('volumeText');
    const volumeIcon = document.getElementById('volumeIcon');
    const volHigh = document.getElementById('volHigh');
    const volMuted = document.getElementById('volMuted');
    const tracksList = document.getElementById('tracksList');
    const collapseHeader = document.getElementById('collapseHeader');
    const collapseContent = document.getElementById('collapseContent');
    const btnAddYt = document.getElementById('btnAddYt');
    const ytUrlInput = document.getElementById('ytUrlInput');
    const btnChooseLocal = document.getElementById('btnChooseLocal');

    // Initialize track list
    function getActivePlaylist() {
      const defaultPlaylist = tracks[activeGenre] || [];
      const genreCustomTracks = customTracks.filter(t => t.genre === activeGenre);
      return [...defaultPlaylist, ...genreCustomTracks];
    }

    function renderPlaylist() {
      tracksList.innerHTML = '';
      const playlist = getActivePlaylist();
      playlist.forEach((track, index) => {
        const item = document.createElement('div');
        item.className = 'track-item' + (index === activeTrackIndex ? ' active' : '');
        item.onclick = () => selectTrack(index);
        
        const titleSpan = document.createElement('span');
        titleSpan.className = 'track-item-title';
        titleSpan.innerText = track.name;
        titleSpan.title = track.name;
        item.appendChild(titleSpan);
        
        const typeSpan = document.createElement('span');
        typeSpan.className = 'track-item-source';
        typeSpan.innerText = track.type === 'youtube' ? 'YT' : 'Local';
        item.appendChild(typeSpan);
        
        tracksList.appendChild(item);
      });
    }

    function setGenre(genre) {
      if (activeGenre === genre) return;
      
      document.getElementById('genre' + activeGenre.charAt(0).toUpperCase() + activeGenre.slice(1)).classList.remove('active');
      activeGenre = genre;
      document.getElementById('genre' + genre.charAt(0).toUpperCase() + genre.slice(1)).classList.add('active');
      
      activeTrackIndex = 0;
      renderPlaylist();
      
      const playlist = getActivePlaylist();
      if (playlist.length > 0) {
        loadTrack(playlist[0]);
        if (isPlaying) {
          playAudio();
        }
      }
    }

    function selectTrack(index) {
      const playlist = getActivePlaylist();
      if (index < 0 || index >= playlist.length) return;
      activeTrackIndex = index;
      
      // Update UI active track classes
      const items = tracksList.getElementsByClassName('track-item');
      for (let i = 0; i < items.length; i++) {
        items[i].classList.toggle('active', i === index);
      }
      
      loadTrack(playlist[index]);
      playAudio();
    }

    function loadTrack(track) {
      // Set metadata
      trackTitle.innerText = track.name;
      trackArtist.innerText = track.type === 'youtube' ? 'YouTube Stream' : 'Local File';
      
      // Cover art
      if (track.type === 'youtube') {
        trackCover.src = 'https://img.youtube.com/vi/' + track.source + '/0.jpg';
      } else {
        trackCover.src = 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&q=80'; // fallback audio image
      }

      // Stop previous active audio device
      if (track.type === 'youtube') {
        localPlayer.pause();
        if (ytReady && ytPlayer) {
          trackStatus.innerText = 'Loading YouTube...';
          ytPlayer.loadVideoById({
            videoId: track.source,
            suggestedQuality: 'tiny'
          });
        }
      } else {
        if (ytReady && ytPlayer) {
          ytPlayer.pauseVideo();
        }
        trackStatus.innerText = 'Loading Local...';
        localPlayer.src = track.source;
        localPlayer.load();
      }
      
      notifyExtensionState();
    }

    function playAudio() {
      const playlist = getActivePlaylist();
      const track = playlist[activeTrackIndex];
      if (!track) return;
      
      isPlaying = true;
      updatePlayPauseButton();
      artworkContainer.classList.add('playing');
      trackStatus.innerText = 'Playing';
      
      if (track.type === 'youtube') {
        if (ytReady && ytPlayer) {
          ytPlayer.setVolume(isMuted ? 0 : volume);
          ytPlayer.playVideo();
        }
      } else {
        localPlayer.volume = (isMuted ? 0 : volume) / 100;
        localPlayer.play().catch(e => {
          console.error(e);
          trackStatus.innerText = 'Error playing local file';
          isPlaying = false;
          updatePlayPauseButton();
          artworkContainer.classList.remove('playing');
          vscode.postMessage({ command: 'error', message: 'Local audio playback failed: ' + e.message });
        });
      }
      
      notifyExtensionState();
    }

    function pauseAudio() {
      isPlaying = false;
      updatePlayPauseButton();
      artworkContainer.classList.remove('playing');
      trackStatus.innerText = 'Paused';
      
      const playlist = getActivePlaylist();
      const track = playlist[activeTrackIndex];
      if (!track) return;
      
      if (track.type === 'youtube') {
        if (ytReady && ytPlayer) {
          ytPlayer.pauseVideo();
        }
      } else {
        localPlayer.pause();
      }
      
      notifyExtensionState();
    }

    function togglePlay() {
      if (isPlaying) {
        pauseAudio();
      } else {
        playAudio();
      }
    }

    function skipTrack() {
      const playlist = getActivePlaylist();
      if (playlist.length === 0) return;
      let nextIndex = activeTrackIndex + 1;
      if (nextIndex >= playlist.length) {
        nextIndex = 0;
      }
      selectTrack(nextIndex);
    }

    function prevTrack() {
      const playlist = getActivePlaylist();
      if (playlist.length === 0) return;
      let prevIndex = activeTrackIndex - 1;
      if (prevIndex < 0) {
        prevIndex = playlist.length - 1;
      }
      selectTrack(prevIndex);
    }

    function updatePlayPauseButton() {
      if (isPlaying) {
        svgPlay.style.display = 'none';
        svgPause.style.display = 'block';
        btnPlayPause.title = 'Pause';
      } else {
        svgPlay.style.display = 'block';
        svgPause.style.display = 'none';
        btnPlayPause.title = 'Play';
      }
    }

    function setVolume(val) {
      volume = parseInt(val);
      volumeSlider.value = volume;
      volumeText.innerText = volume + '%';
      
      const playlist = getActivePlaylist();
      const track = playlist[activeTrackIndex];
      if (track) {
        if (track.type === 'youtube' && ytReady && ytPlayer) {
          ytPlayer.setVolume(isMuted ? 0 : volume);
        } else if (track.type === 'local') {
          localPlayer.volume = (isMuted ? 0 : volume) / 100;
        }
      }
      
      notifyExtensionState();
    }

    function toggleMute() {
      isMuted = !isMuted;
      if (isMuted) {
        volHigh.style.display = 'none';
        volMuted.style.display = 'block';
      } else {
        volHigh.style.display = 'block';
        volMuted.style.display = 'none';
      }
      setVolume(volume);
    }

    function notifyExtensionState() {
      const playlist = getActivePlaylist();
      const track = playlist[activeTrackIndex];
      const trackName = track ? track.name : 'Unknown';
      
      vscode.postMessage({
        command: 'playbackStateChanged',
        playing: isPlaying,
        trackName: trackName,
        genre: activeGenre,
        volume: volume
      });
    }

    // Parse YouTube URLs to extract video ID
    function extractYoutubeId(url) {
      if (/^[a-zA-Z0-9_-]{11}$/.test(url)) return url; // Already an ID
      
      const regExp = /^.*(youtu.be\\/|v\\/|u\\/\\w\\/|embed\\/|watch\\?v=|\\&v=|live\\/)([^#\\&\\?]*).*/;
      const match = url.match(regExp);
      return (match && match[2].length === 11) ? match[2] : null;
    }

    // Collapse panel toggler
    collapseHeader.onclick = () => {
      const isCollapsed = collapseContent.classList.toggle('collapsed');
      collapseHeader.classList.toggle('collapsed', isCollapsed);
    };

    // Add YouTube Custom Track
    btnAddYt.onclick = () => {
      const url = ytUrlInput.value.trim();
      if (!url) return;
      
      const videoId = extractYoutubeId(url);
      if (!videoId) {
        vscode.postMessage({ command: 'error', message: 'Invalid YouTube URL or Video ID' });
        return;
      }
      
      // Prompt for a name inside WebView or generate simple title
      const name = prompt('Enter a name for this custom YouTube track:', 'Custom YT: ' + videoId);
      if (name === null) return; // cancelled
      
      const newTrack = {
        id: 'yt_' + Date.now(),
        name: name.trim() || ('YouTube Track ' + videoId),
        type: 'youtube',
        source: videoId,
        genre: activeGenre
      };
      
      customTracks.push(newTrack);
      ytUrlInput.value = '';
      
      // Persist in VS Code state
      vscode.postMessage({
        command: 'saveCustomTracks',
        tracks: customTracks
      });
      
      renderPlaylist();
      selectTrack(getActivePlaylist().length - 1);
    };

    // Request Choose Local File
    btnChooseLocal.onclick = () => {
      vscode.postMessage({
        command: 'pickLocalFile',
        genre: activeGenre
      });
    };

    // Message handler from Extension Host
    window.addEventListener('message', event => {
      const message = event.data;
      switch (message.command) {
        case 'play':
          playAudio();
          break;
        case 'pause':
          pauseAudio();
          break;
        case 'togglePlay':
          togglePlay();
          break;
        case 'skip':
          skipTrack();
          break;
        case 'previous':
          prevTrack();
          break;
        case 'setVolume':
          setVolume(message.volume);
          break;
        case 'changeGenre':
          setGenre(message.genre);
          break;
        case 'loadCustomTracks':
          customTracks = message.tracks || [];
          renderPlaylist();
          break;
        case 'addLocalTrack':
          // Extension selected a local file and returned details
          const newLocalTrack = {
            id: 'local_' + Date.now(),
            name: message.name,
            type: 'local',
            source: message.source, // Webview URI path
            genre: message.genre
          };
          customTracks.push(newLocalTrack);
          
          vscode.postMessage({
            command: 'saveCustomTracks',
            tracks: customTracks
          });
          
          renderPlaylist();
          selectTrack(getActivePlaylist().length - 1);
          break;
        case 'syncConfig':
          if (message.volume !== undefined) setVolume(message.volume);
          if (message.genre !== undefined) setGenre(message.genre);
          break;
      }
    });

    // YouTube IFrame Player API Setup
    // Dynamically inject script
    var tag = document.createElement('script');
    tag.src = "https://www.youtube.com/iframe_api";
    var firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

    // Global function called when YT API loaded
    window.onYouTubeIframeAPIReady = function() {
      const playlist = getActivePlaylist();
      const firstTrack = playlist[0];
      const videoId = firstTrack && firstTrack.type === 'youtube' ? firstTrack.source : 'jfKfPfyJRdk';

      ytPlayer = new YT.Player('ytPlayer', {
        height: '200',
        width: '200',
        videoId: videoId,
        playerVars: {
          'autoplay': 0,
          'controls': 0,
          'disablekb': 1,
          'fs': 0,
          'modestbranding': 1,
          'rel': 0,
          'showinfo': 0,
          'iv_load_policy': 3,
          'origin': 'http://localhost',
          'widget_referrer': 'http://localhost'
        },
        events: {
          'onReady': onPlayerReady,
          'onStateChange': onPlayerStateChange,
          'onError': onPlayerError
        }
      });
    };

    function onPlayerReady(event) {
      ytReady = true;
      trackStatus.innerText = 'Ready';
      
      // Let extension know we are ready to receive state
      vscode.postMessage({ command: 'playerReady' });
      
      // Autoplay if requested
      if (${autoPlay}) {
        setTimeout(() => {
          playAudio();
        }, 1000);
      }
    }

    function onPlayerStateChange(event) {
      // YT.PlayerState: -1 (unstarted), 0 (ended), 1 (playing), 2 (paused), 3 (buffering), 5 (cued)
      if (event.data === YT.PlayerState.PLAYING) {
        trackStatus.innerText = 'Playing';
        isPlaying = true;
        updatePlayPauseButton();
        artworkContainer.classList.add('playing');
        notifyExtensionState();
      } else if (event.data === YT.PlayerState.PAUSED) {
        trackStatus.innerText = 'Paused';
        isPlaying = false;
        updatePlayPauseButton();
        artworkContainer.classList.remove('playing');
        notifyExtensionState();
      } else if (event.data === YT.PlayerState.BUFFERING) {
        trackStatus.innerText = 'Buffering...';
      } else if (event.data === YT.PlayerState.ENDED) {
        // Auto skip to next when a video ends (relevant for non-live streams)
        skipTrack();
      }
    }

    function onPlayerError(event) {
      console.error('YouTube Player Error:', event.data);
      trackStatus.innerText = 'Error playing video';
      isPlaying = false;
      updatePlayPauseButton();
      artworkContainer.classList.remove('playing');
      
      vscode.postMessage({ 
        command: 'error', 
        message: 'YouTube Playback Error. Code: ' + event.data + '. Try skipping or adding another track.' 
      });
    }

    // HTML5 Local Audio Player events
    localPlayer.onplay = () => {
      trackStatus.innerText = 'Playing';
      isPlaying = true;
      updatePlayPauseButton();
      artworkContainer.classList.add('playing');
      notifyExtensionState();
    };

    localPlayer.onpause = () => {
      trackStatus.innerText = 'Paused';
      isPlaying = false;
      updatePlayPauseButton();
      artworkContainer.classList.remove('playing');
      notifyExtensionState();
    };

    localPlayer.onended = () => {
      skipTrack();
    };

    // Keyboard controls inside Webview
    document.addEventListener('keydown', e => {
      if (e.code === 'Space' && document.activeElement !== ytUrlInput) {
        e.preventDefault();
        togglePlay();
      }
    });

    // Wire up events
    btnPlayPause.onclick = togglePlay;
    btnNext.onclick = skipTrack;
    btnPrev.onclick = prevTrack;
    volumeSlider.oninput = (e) => setVolume(e.target.value);
    volumeIcon.onclick = toggleMute;

    // Initial render
    renderPlaylist();
    loadTrack(getActivePlaylist()[0]);
  </script>
</body>
</html>`;
}



