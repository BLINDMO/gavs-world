const { app, BrowserWindow, ipcMain, session } = require('electron');
const path = require('path');
const fs = require('fs');

const isDev = !app.isPackaged;

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    frame: false,
    backgroundColor: '#0a0a0f',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true,
      allowRunningInsecureContent: false,
      webSecurity: true
    },
    icon: path.join(__dirname, 'public/icon.png')
  });

  // Start maximized for best experience
  mainWindow.maximize();

  if (isDev) {
    mainWindow.loadURL('http://localhost:5180');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC Handlers for window controls
ipcMain.on('minimize-window', () => {
  mainWindow?.minimize();
});

ipcMain.on('maximize-window', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});

ipcMain.on('close-window', () => {
  mainWindow?.close();
});

// Save/Load game data
const userDataPath = app.getPath('userData');
const saveFilePath = path.join(userDataPath, 'gavs-world-save.json');

ipcMain.handle('save-game', async (event, data) => {
  try {
    fs.writeFileSync(saveFilePath, JSON.stringify(data, null, 2));
    return { success: true };
  } catch (error) {
    console.error('Failed to save game:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('load-game', async () => {
  try {
    if (fs.existsSync(saveFilePath)) {
      const data = fs.readFileSync(saveFilePath, 'utf-8');
      return { success: true, data: JSON.parse(data) };
    }
    return { success: true, data: null };
  } catch (error) {
    console.error('Failed to load game:', error);
    return { success: false, error: error.message };
  }
});

// Reset all user data to fresh state
ipcMain.handle('reset-user-data', async () => {
  try {
    // Clear localStorage and other storage
    await session.defaultSession.clearStorageData({
      storages: ['localstorage', 'indexdb', 'websql', 'serviceworkers', 'cachestorage']
    });

    // Delete save file if it exists
    if (fs.existsSync(saveFilePath)) {
      fs.unlinkSync(saveFilePath);
    }

    console.log('User data reset successfully');

    // Reload the window
    if (mainWindow) {
      mainWindow.reload();
    }

    return { success: true };
  } catch (error) {
    console.error('Failed to reset user data:', error);
    return { success: false, error: error.message };
  }
});

// YouTube search - scrapes YouTube directly
ipcMain.handle('youtube-search', async (event, query) => {
  const https = require('https');

  try {
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    console.log(`Searching YouTube: ${searchUrl}`);

    const html = await new Promise((resolve, reject) => {
      const req = https.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
        },
        timeout: 15000
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(data));
      });
      req.on('error', reject);
      req.on('timeout', () => { req.destroy(); reject(new Error('Request timeout')); });
    });

    // Extract video data from ytInitialData
    const dataMatch = html.match(/var ytInitialData = ({.*?});<\/script>/s);
    if (!dataMatch) {
      // Try alternative pattern
      const altMatch = html.match(/ytInitialData["\s]*=["\s]*({.*?});/s);
      if (!altMatch) {
        console.log('Could not find ytInitialData in response');
        return { success: false, error: 'Could not parse YouTube response' };
      }
    }

    const jsonStr = dataMatch ? dataMatch[1] : html.match(/ytInitialData["\s]*=["\s]*({.*?});/s)?.[1];
    if (!jsonStr) {
      return { success: false, error: 'Could not parse YouTube response' };
    }

    const data = JSON.parse(jsonStr);
    const contents = data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents;

    if (!contents) {
      return { success: false, error: 'No search results found' };
    }

    const videos = [];
    const MAX_RESULTS = 20;
    for (const section of contents) {
      const items = section?.itemSectionRenderer?.contents || [];
      for (const item of items) {
        const video = item?.videoRenderer;
        if (video && video.videoId) {
          // Always use the standard YouTube thumbnail URL for reliability
          const thumbnailUrl = `https://i.ytimg.com/vi/${video.videoId}/mqdefault.jpg`;
          videos.push({
            id: video.videoId,
            title: video.title?.runs?.[0]?.text || 'Unknown Title',
            author: video.ownerText?.runs?.[0]?.text || 'Unknown',
            thumbnail: thumbnailUrl,
            duration: video.lengthText?.simpleText || '',
            views: video.viewCountText?.simpleText || ''
          });
        }
        if (videos.length >= MAX_RESULTS) break;
      }
      if (videos.length >= MAX_RESULTS) break;
    }

    if (videos.length > 0) {
      console.log(`Found ${videos.length} videos`);
      return { success: true, data: videos };
    }

    return { success: false, error: 'No videos found for this search' };
  } catch (err) {
    console.error('YouTube search error:', err);
    return { success: false, error: 'Could not connect to YouTube. Please try again.' };
  }
});

// Music search - searches YouTube Music for audio tracks
ipcMain.handle('music-search', async (event, query) => {
  const https = require('https');

  try {
    // Search YouTube with music filter
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query + ' music audio')}&sp=EgIQAQ%3D%3D`;
    console.log(`Searching music: ${searchUrl}`);

    const html = await new Promise((resolve, reject) => {
      const req = https.get(searchUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
          'Accept': 'text/html'
        },
        timeout: 15000
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(data));
      });
      req.on('error', reject);
      req.on('timeout', () => { req.destroy(); reject(new Error('Request timeout')); });
    });

    const dataMatch = html.match(/var ytInitialData = ({.*?});<\/script>/s);
    const jsonStr = dataMatch ? dataMatch[1] : html.match(/ytInitialData["\s]*=["\s]*({.*?});/s)?.[1];

    if (!jsonStr) {
      return { success: false, error: 'Could not parse response' };
    }

    const data = JSON.parse(jsonStr);
    const contents = data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents;

    if (!contents) {
      return { success: false, error: 'No results found' };
    }

    const tracks = [];
    for (const section of contents) {
      const items = section?.itemSectionRenderer?.contents || [];
      for (const item of items) {
        const video = item?.videoRenderer;
        if (video && video.videoId) {
          // Extract artist from title or channel
          const fullTitle = video.title?.runs?.[0]?.text || '';
          const channel = video.ownerText?.runs?.[0]?.text || 'Unknown Artist';

          // Try to parse "Artist - Song" format
          let artist = channel;
          let title = fullTitle;
          if (fullTitle.includes(' - ')) {
            const parts = fullTitle.split(' - ');
            artist = parts[0].trim();
            title = parts.slice(1).join(' - ').trim();
          }

          tracks.push({
            id: video.videoId,
            title: title,
            artist: artist,
            duration: video.lengthText?.simpleText || '',
            thumbnail: `https://i.ytimg.com/vi/${video.videoId}/mqdefault.jpg`
          });
        }
        if (tracks.length >= 15) break;
      }
      if (tracks.length >= 15) break;
    }

    if (tracks.length > 0) {
      console.log(`Found ${tracks.length} music tracks`);
      return { success: true, data: tracks };
    }

    return { success: false, error: 'No music found' };
  } catch (err) {
    console.error('Music search error:', err);
    return { success: false, error: 'Search failed' };
  }
});

// Get audio stream URL for a video
ipcMain.handle('get-audio-stream', async (event, videoId) => {
  try {
    const play = require('play-dl');

    // Get stream info
    const stream = await play.stream(`https://www.youtube.com/watch?v=${videoId}`, {
      quality: 2 // Audio only
    });

    if (stream && stream.url) {
      return { success: true, url: stream.url };
    }

    // Fallback: return embed URL (plays video but extracts audio experience)
    return {
      success: true,
      url: `https://www.youtube.com/embed/${videoId}?autoplay=1`,
      fallback: true
    };
  } catch (err) {
    console.error('Audio stream error:', err);
    // Fallback to embed
    return {
      success: true,
      url: `https://www.youtube.com/embed/${videoId}?autoplay=1`,
      fallback: true
    };
  }
});
