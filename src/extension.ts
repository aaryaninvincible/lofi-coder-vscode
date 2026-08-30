import * as vscode from 'vscode';
import { LofiPlayerViewProvider } from './lofiPlayerViewProvider';

export function activate(context: vscode.ExtensionContext) {
  let isPlaying = false;
  let currentTrack = 'Offline';
  let currentVolume = vscode.workspace.getConfiguration('lofiCoder').get<number>('volume') ?? 50;
  let currentGenre = vscode.workspace.getConfiguration('lofiCoder').get<string>('defaultGenre') ?? 'lofi';

  // Create status bar items
  const trackStatusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 1002);
  trackStatusBarItem.command = 'lofiCoder.openMenu';
  trackStatusBarItem.tooltip = 'LoFi Coder: Click to open menu';
  context.subscriptions.push(trackStatusBarItem);

  const playPauseStatusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 1001);
  playPauseStatusBarItem.command = 'lofiCoder.togglePlay';
  playPauseStatusBarItem.tooltip = 'Play/Pause Music';
  context.subscriptions.push(playPauseStatusBarItem);

  const skipStatusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 1000);
  skipStatusBarItem.command = 'lofiCoder.skip';
  skipStatusBarItem.tooltip = 'Skip Track';
  context.subscriptions.push(skipStatusBarItem);

  // Helper to update status bar UI
  function updateStatusBar() {
    // Play/Pause icon
    if (isPlaying) {
      playPauseStatusBarItem.text = '$(debug-pause)';
      playPauseStatusBarItem.tooltip = 'Pause Music';
    } else {
      playPauseStatusBarItem.text = '$(play)';
      playPauseStatusBarItem.tooltip = 'Play Music';
    }
    playPauseStatusBarItem.show();

    // Skip icon
    skipStatusBarItem.text = '$(chevron-right)';
    skipStatusBarItem.show();

    // Track text
    let trackText = currentTrack;
    if (trackText.length > 25) {
      trackText = trackText.slice(0, 22) + '...';
    }
    const genreEmoji = currentGenre === 'lofi' ? '🎧' : currentGenre === 'ambient' ? '🌧️' : '🎹';
    trackStatusBarItem.text = `${genreEmoji} ${trackText} (${currentVolume}%)`;
    trackStatusBarItem.show();
  }

  // State callback from Webview View
  const onStateChanged = (playing: boolean, trackName: string, genre: string, volume: number) => {
    isPlaying = playing;
    currentTrack = trackName;
    currentGenre = genre;
    currentVolume = volume;
    updateStatusBar();
  };

  // Register the webview view provider
  const provider = new LofiPlayerViewProvider(context.extensionUri, context.globalState, onStateChanged);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(
      LofiPlayerViewProvider.viewType,
      provider,
      {
        webviewOptions: {
          retainContextWhenHidden: true // Crucial: Keeps audio playing in background!
        }
      }
    )
  );

  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand('lofiCoder.play', () => {
      provider.play();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('lofiCoder.pause', () => {
      provider.pause();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('lofiCoder.togglePlay', () => {
      provider.togglePlay();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('lofiCoder.skip', () => {
      provider.skip();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('lofiCoder.previous', () => {
      provider.previous();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('lofiCoder.addCustomSource', () => {
      // Focus sidebar so users can add custom tracks directly in the card UI
      vscode.commands.executeCommand('lofiCoderSidebarView.focus');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('lofiCoder.openMenu', async () => {
      const playLabel = isPlaying ? '$(debug-pause) Pause Music' : '$(play) Play Music';
      
      const items: vscode.QuickPickItem[] = [
        { label: playLabel, description: 'Toggle playback' },
        { label: '$(chevron-right) Next Track', description: 'Skip current track' },
        { label: '$(chevron-left) Previous Track', description: 'Go back a track' },
        { label: '$(symbol-music) Change Genre', description: `Current: ${currentGenre.toUpperCase()}` },
        { label: '$(unmute) Adjust Volume', description: `Current: ${currentVolume}%` },
        { label: '$(link) Add Custom Stream / Local File', description: 'Focus player view' }
      ];

      const choice = await vscode.window.showQuickPick(items, {
        placeHolder: `LoFi Coder Menu (Playing: ${currentTrack})`
      });

      if (!choice) return;

      if (choice.label.includes('Play Music') || choice.label.includes('Pause Music')) {
        vscode.commands.executeCommand('lofiCoder.togglePlay');
      } else if (choice.label.includes('Next Track')) {
        vscode.commands.executeCommand('lofiCoder.skip');
      } else if (choice.label.includes('Previous Track')) {
        vscode.commands.executeCommand('lofiCoder.previous');
      } else if (choice.label.includes('Add Custom Stream')) {
        vscode.commands.executeCommand('lofiCoder.addCustomSource');
      } else if (choice.label.includes('Change Genre')) {
        const genres = [
          { label: 'Lo-Fi', description: 'Relaxing beats to study/work to' },
          { label: 'Ambient', description: 'Soothing rain and space soundscapes' },
          { label: 'Classical', description: 'Focused concentration piano & orchestra' }
        ];
        const genreChoice = await vscode.window.showQuickPick(genres, {
          placeHolder: 'Select music genre'
        });
        if (genreChoice) {
          const newGenre = genreChoice.label.toLowerCase().replace('-', '');
          provider.changeGenre(newGenre);
        }
      } else if (choice.label.includes('Adjust Volume')) {
        const volItems = [];
        for (let i = 0; i <= 100; i += 10) {
          volItems.push({
            label: `${i}%`,
            description: i === currentVolume ? 'Current' : ''
          });
        }
        const volChoice = await vscode.window.showQuickPick(volItems, {
          placeHolder: 'Select playback volume level'
        });
        if (volChoice) {
          const vol = parseInt(volChoice.label);
          provider.setVolume(vol);
        }
      }
    })
  );

  // Monitor settings changes
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration(e => {
      if (e.affectsConfiguration('lofiCoder.volume')) {
        const newVolume = vscode.workspace.getConfiguration('lofiCoder').get<number>('volume') ?? 50;
        provider.syncConfig(newVolume, undefined);
      }
      if (e.affectsConfiguration('lofiCoder.defaultGenre')) {
        const newGenre = vscode.workspace.getConfiguration('lofiCoder').get<string>('defaultGenre') ?? 'lofi';
        provider.syncConfig(undefined, newGenre);
      }
    })
  );

  // Auto-play on startup if setting is checked
  const autoPlay = vscode.workspace.getConfiguration('lofiCoder').get<boolean>('autoPlay') ?? false;
  if (autoPlay) {
    // Open the sidebar view programmatically to trigger loading and audio playback
    vscode.commands.executeCommand('lofiCoderSidebarView.focus');
  } else {
    updateStatusBar();
  }
}

export function deactivate() {}
