import * as vscode from 'vscode';
import * as path from 'path';
import { getHtmlForWebview } from './playerHtml';

export class LofiPlayerViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'lofiCoderSidebarView';
  private _view?: vscode.WebviewView;

  constructor(
    private readonly _extensionUri: vscode.Uri,
    private readonly _globalState: vscode.Memento,
    private readonly _onStateChanged: (playing: boolean, trackName: string, genre: string, volume: number) => void
  ) {}

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ) {
    this._view = webviewView;

    // Retain context when hidden is key so the audio keeps playing when the sidebar is collapsed
    webviewView.description = "Audio Player";

    const config = vscode.workspace.getConfiguration('lofiCoder');
    const defaultVolume = config.get<number>('volume') ?? 50;
    const defaultGenre = config.get<string>('defaultGenre') ?? 'lofi';
    const autoPlay = config.get<boolean>('autoPlay') ?? false;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        this._extensionUri,
        ...(vscode.workspace.workspaceFolders?.map(f => f.uri) || [])
      ]
    };

    webviewView.webview.html = getHtmlForWebview(
      webviewView.webview,
      this._extensionUri,
      defaultGenre,
      defaultVolume,
      autoPlay
    );

    webviewView.webview.onDidReceiveMessage(async (data) => {
      switch (data.command) {
        case 'playerReady': {
          // Send saved custom tracks
          const savedTracks = this._globalState.get<any[]>('lofiCoder.customTracks') || [];
          this.postMessage({
            command: 'loadCustomTracks',
            tracks: savedTracks
          });
          break;
        }
        case 'playbackStateChanged': {
          this._onStateChanged(data.playing, data.trackName, data.genre, data.volume);
          break;
        }
        case 'saveCustomTracks': {
          await this._globalState.update('lofiCoder.customTracks', data.tracks);
          break;
        }
        case 'pickLocalFile': {
          const result = await vscode.window.showOpenDialog({
            canSelectFiles: true,
            canSelectFolders: false,
            canSelectMany: false,
            filters: {
              'Audio Files': ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac']
            },
            title: 'Select Local Audio File'
          });

          if (result && result.length > 0 && this._view) {
            const fileUri = result[0];
            const fileDir = vscode.Uri.file(path.dirname(fileUri.fsPath));
            
            // Dynamically expand localResourceRoots to allow loading this file's folder in the webview
            const currentRoots = this._view.webview.options.localResourceRoots || [];
            this._view.webview.options = {
              enableScripts: true,
              localResourceRoots: [
                ...currentRoots,
                fileDir
              ]
            };

            const webviewUri = this._view.webview.asWebviewUri(fileUri);
            this.postMessage({
              command: 'addLocalTrack',
              name: path.basename(fileUri.fsPath),
              source: webviewUri.toString(),
              genre: data.genre
            });
          }
          break;
        }
        case 'error': {
          vscode.window.showErrorMessage(`LoFi Coder: ${data.message}`);
          break;
        }
      }
    });
  }

  public play() {
    this.postMessage({ command: 'play' });
  }

  public pause() {
    this.postMessage({ command: 'pause' });
  }

  public togglePlay() {
    this.postMessage({ command: 'togglePlay' });
  }

  public skip() {
    this.postMessage({ command: 'skip' });
  }

  public previous() {
    this.postMessage({ command: 'previous' });
  }

  public setVolume(volume: number) {
    this.postMessage({ command: 'setVolume', volume });
  }

  public changeGenre(genre: string) {
    this.postMessage({ command: 'changeGenre', genre });
  }

  public syncConfig(volume?: number, genre?: string) {
    this.postMessage({ command: 'syncConfig', volume, genre });
  }

  private postMessage(message: any) {
    if (this._view) {
      this._view.webview.postMessage(message);
    }
  }
}
