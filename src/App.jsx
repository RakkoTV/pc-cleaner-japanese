import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('cleaner');
  const [systemInfo, setSystemInfo] = useState(null);
  const [tempFiles, setTempFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState(new Set());
  const [scanning, setScanning] = useState(false);
  const [cleaning, setCleaning] = useState(false);

  const [downloadsFiles, setDownloadsFiles] = useState([]);
  const [organizedFiles, setOrganizedFiles] = useState([]);
  const [organizing, setOrganizing] = useState(false);

  const [progress, setProgress] = useState({ current: 0, total: 0, message: '' });
  const [showProgress, setShowProgress] = useState(false);

  useEffect(() => {
    loadSystemInfo();
  }, []);

  const loadSystemInfo = async () => {
    if (window.electronAPI) {
      const info = await window.electronAPI.getSystemInfo();
      setSystemInfo(info);
    }
  };

  const scanTempFiles = async () => {
    setScanning(true);
    setShowProgress(true);
    setProgress({ current: 0, total: 100, message: '一時ファイルをスキャン中...' });
    if (window.electronAPI) {
      const files = await window.electronAPI.getTempFiles();
      setTempFiles(files);
      setProgress({ current: 100, total: 100, message: `${files.length}個のファイルが見つかりました！` });
    }
    setTimeout(() => {
      setScanning(false);
      setShowProgress(false);
    }, 500);
  };

  const toggleFileSelection = (filePath) => {
    const newSelected = new Set(selectedFiles);
    if (newSelected.has(filePath)) {
      newSelected.delete(filePath);
    } else {
      newSelected.add(filePath);
    }
    setSelectedFiles(newSelected);
  };

  const selectAllFiles = () => {
    setSelectedFiles(new Set(tempFiles.map(f => f.path)));
  };

  const deselectAllFiles = () => {
    setSelectedFiles(new Set());
  };

  const cleanFiles = async () => {
    setCleaning(true);
    setShowProgress(true);
    const filesToDelete = Array.from(selectedFiles);
    setProgress({ current: 0, total: filesToDelete.length, message: 'ファイルを削除中...' });

    if (window.electronAPI) {
      const result = await window.electronAPI.deleteFiles(filesToDelete);

      for (let i = 0; i < filesToDelete.length; i++) {
        setProgress({
          current: i + 1,
          total: filesToDelete.length,
          message: `ファイルを削除中 ${i + 1} / ${filesToDelete.length}...`
        });
        await new Promise(resolve => setTimeout(resolve, 50));
      }

      setProgress({ current: filesToDelete.length, total: filesToDelete.length, message: `${result.deleted}個のファイルを削除しました！` });

      setTimeout(() => {
        alert(`完了！${result.deleted}個のファイルを削除しました。${result.errors}個のエラー。`);
        setSelectedFiles(new Set());
        setCleaning(false);
        setShowProgress(false);
        scanTempFiles();
      }, 500);
    }
  };

  const scanDownloads = async () => {
    setScanning(true);
    setShowProgress(true);
    setProgress({ current: 0, total: 100, message: 'ダウンロードフォルダをスキャン中...' });
    if (window.electronAPI) {
      const downloadsPath = await window.electronAPI.getDownloadsFolder();
      const files = await window.electronAPI.getFilesInFolder(downloadsPath);
      setDownloadsFiles(files);
      setProgress({ current: 100, total: 100, message: `${files.length}個のファイルが見つかりました！` });
    }
    setTimeout(() => {
      setScanning(false);
      setShowProgress(false);
    }, 500);
  };

  const organizeDownloads = async () => {
    setOrganizing(true);
    setShowProgress(true);
    const filesToOrganize = downloadsFiles.filter(f => {
      const ext = f.extension;
      return ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg', '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.txt', '.odt', '.mp4', '.avi', '.mkv', '.mov', '.wmv', '.mp3', '.wav', '.flac', '.ogg', '.exe', '.msi', '.zip', '.rar', '.7z'].includes(ext);
    });

    setProgress({ current: 0, total: filesToOrganize.length, message: 'ファイルを整理中...' });

    if (window.electronAPI) {
      const downloadsPath = await window.electronAPI.getDownloadsFolder();
      const organized = [];

      for (let i = 0; i < filesToOrganize.length; i++) {
        const file = filesToOrganize[i];
        let targetFolder = downloadsPath;
        let category = '';

        const ext = file.extension;
        if (['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'].includes(ext)) {
          targetFolder = `${downloadsPath}\\画像`;
          category = '画像';
        } else if (['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.txt', '.odt'].includes(ext)) {
          targetFolder = `${downloadsPath}\\書類`;
          category = '書類';
        } else if (['.mp4', '.avi', '.mkv', '.mov', '.wmv'].includes(ext)) {
          targetFolder = `${downloadsPath}\\動画`;
          category = '動画';
        } else if (['.mp3', '.wav', '.flac', '.ogg'].includes(ext)) {
          targetFolder = `${downloadsPath}\\音楽`;
          category = '音楽';
        } else if (['.exe', '.msi', '.zip', '.rar', '.7z'].includes(ext)) {
          targetFolder = `${downloadsPath}\\インストーラー`;
          category = 'インストーラー';
        }

        setProgress({
          current: i + 1,
          total: filesToOrganize.length,
          message: `整理中: ${file.name}`
        });

        if (category && file.path !== targetFolder) {
          const result = await window.electronAPI.organizeFile(file.path, targetFolder);
          if (result.success) {
            organized.push({ ...file, category, newPath: result.path });
          }
        }
      }

      setProgress({ current: filesToOrganize.length, total: filesToOrganize.length, message: `${organized.length}個のファイルを整理しました！` });

      setTimeout(() => {
        setOrganizedFiles(organized);
        alert(`完了！${organized.length}個のファイルを整理しました。`);
        setOrganizing(false);
        setShowProgress(false);
        scanDownloads();
      }, 500);
    }
  };

  const openFolder = async () => {
    if (window.electronAPI) {
      const path = await window.electronAPI.getDownloadsFolder();
      await window.electronAPI.openFolder(path);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🇺🇾 PCクリーナー＆整理ツール</h1>
        <p className="subtitle">3回のクリックでPCをクリーニング・整理</p>
      </header>

      <nav className="tabs">
        <button
          className={`tab ${activeTab === 'cleaner' ? 'active' : ''}`}
          onClick={() => setActiveTab('cleaner')}
        >
          🧹 クリーナー
        </button>
        <button
          className={`tab ${activeTab === 'organizer' ? 'active' : ''}`}
          onClick={() => setActiveTab('organizer')}
        >
          📁 整理ツール
        </button>
        <button
          className={`tab ${activeTab === 'info' ? 'active' : ''}`}
          onClick={() => setActiveTab('info')}
        >
          ℹ️ システム
        </button>
      </nav>

      <main className="content">
        {showProgress && (
          <div className="progress-overlay">
            <div className="progress-container">
              <div className="progress-header">
                <span className="progress-message">{progress.message}</span>
                <span className="progress-percentage">
                  {progress.total > 0 ? Math.round((progress.current / progress.total) * 100) : 0}%
                </span>
              </div>
              <div className="progress-bar-bg">
                <div
                  className="progress-bar-fill"
                  style={{
                    width: `${progress.total > 0 ? (progress.current / progress.total) * 100 : 0}%`
                  }}
                />
              </div>
              <div className="progress-details">
                {progress.current} / {progress.total}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'cleaner' && (
          <div className="tab-content">
            <div className="info-box">
              <h3>一時ファイル</h3>
              <p>一時ファイルは不要な容量を占有し、PCの動作を遅くする可能性があります。</p>
            </div>

            {tempFiles.length > 0 && (
              <div className="selection-info">
                <span>{selectedFiles.size} / {tempFiles.length} ファイル選択中</span>
                <span className="size">
                  {Array.from(selectedFiles).reduce((acc, path) => {
                    const file = tempFiles.find(f => f.path === path);
                    return acc + (file?.size || 0);
                  }, 0) > 0 &&
                    `${(Array.from(selectedFiles).reduce((acc, path) => {
                      const file = tempFiles.find(f => f.path === path);
                      return acc + (file?.size || 0);
                    }, 0) / 1024 / 1024).toFixed(2)} MB`
                  }
                </span>
              </div>
            )}

            <div className="actions">
              {!tempFiles.length ? (
                <button
                  className="btn btn-primary"
                  onClick={scanTempFiles}
                  disabled={scanning}
                >
                  {scanning ? 'スキャン中...' : '🔍 一時ファイルをスキャン'}
                </button>
              ) : (
                <>
                  <button className="btn btn-secondary" onClick={selectAllFiles}>
                    すべて選択
                  </button>
                  <button className="btn btn-secondary" onClick={deselectAllFiles}>
                    選択解除
                  </button>
                  <button
                    className="btn btn-danger"
                    onClick={cleanFiles}
                    disabled={selectedFiles.size === 0 || cleaning}
                  >
                    {cleaning ? '削除中...' : `🗑️ ${selectedFiles.size}個のファイルを削除`}
                  </button>
                </>
              )}
            </div>

            {tempFiles.length > 0 && (
              <div className="file-list">
                {tempFiles.map((file) => (
                  <div
                    key={file.path}
                    className={`file-item ${selectedFiles.has(file.path) ? 'selected' : ''}`}
                    onClick={() => toggleFileSelection(file.path)}
                  >
                    <input
                      type="checkbox"
                      checked={selectedFiles.has(file.path)}
                      onChange={() => toggleFileSelection(file.path)}
                    />
                    <span className="file-name">{file.name}</span>
                    <span className="file-size">
                      {(file.size / 1024).toFixed(2)} KB
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'organizer' && (
          <div className="tab-content">
            <div className="info-box">
              <h3>ダウンロード整理ツール</h3>
              <p>ダウンロードフォルダを自動的に整理：画像、書類、動画、音楽、インストーラー。</p>
            </div>

            {downloadsFiles.length > 0 && (
              <div className="stats">
                <span>{downloadsFiles.length}個のファイルが見つかりました</span>
              </div>
            )}

            <div className="actions">
              {!downloadsFiles.length ? (
                <button
                  className="btn btn-primary"
                  onClick={scanDownloads}
                  disabled={scanning}
                >
                  {scanning ? 'スキャン中...' : '🔍 ダウンロードをスキャン'}
                </button>
              ) : (
                <>
                  <button className="btn btn-secondary" onClick={scanDownloads}>
                    🔄 再スキャン
                  </button>
                  <button className="btn btn-secondary" onClick={openFolder}>
                    📂 フォルダを開く
                  </button>
                  <button
                    className="btn btn-success"
                    onClick={organizeDownloads}
                    disabled={organizing}
                  >
                    {organizing ? '整理中...' : '📁 ファイルを整理'}
                  </button>
                </>
              )}
            </div>

            {organizedFiles.length > 0 && (
              <div className="organized-list">
                <h4>整理されたファイル:</h4>
                {organizedFiles.map((file, index) => (
                  <div key={index} className="organized-item">
                    <span className="category">{file.category}</span>
                    <span className="file-name">{file.name}</span>
                  </div>
                ))}
              </div>
            )}

            {downloadsFiles.length > 0 && (
              <div className="file-list">
                <h4>ダウンロード内のファイル:</h4>
                {downloadsFiles.map((file) => (
                  <div key={file.path} className="file-item-small">
                    <span className="file-extension">{file.extension}</span>
                    <span className="file-name">{file.name}</span>
                    <span className="file-size">
                      {(file.size / 1024).toFixed(2)} KB
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'info' && (
          <div className="tab-content">
            <div className="info-grid">
              {systemInfo && (
                <>
                  <div className="info-card">
                    <h4>システム</h4>
                    <p><strong>プラットフォーム:</strong> {systemInfo.platform}</p>
                    <p><strong>アーキテクチャ:</strong> {systemInfo.arch}</p>
                    <p><strong>ホスト名:</strong> {systemInfo.hostname}</p>
                  </div>

                  <div className="info-card">
                    <h4>メモリ</h4>
                    <p><strong>合計:</strong> {systemInfo.totalmem} GB</p>
                    <p><strong>空き:</strong> {systemInfo.freemem} GB</p>
                    <p><strong>使用中:</strong> {(systemInfo.totalmem - systemInfo.freemem).toFixed(1)} GB</p>
                  </div>

                  <div className="info-card">
                    <h4>フォルダ</h4>
                    <p><strong>ホーム:</strong> {systemInfo.homedir}</p>
                    <p><strong>一時:</strong> {systemInfo.tmpdir}</p>
                  </div>
                </>
              )}
            </div>

            <div className="info-box">
              <h3>PCクリーナーについて</h3>
              <p>このアプリケーションは、PCをクリーニング・整理するためのシンプルで安全なソリューションを必要とするユーザーのために設計されました。</p>
              <ul>
                <li>✅ 広告やマルウェアなし</li>
                <li>✅ 100%日本語インターフェース</li>
                <li>✅ シンプルな3回クリック操作</li>
                <li>✅ 無料</li>
              </ul>
            </div>

            <div className="social-section">
              <h3>👨‍💻 開発者とつながる</h3>
              <p>ソーシャルメディアでフォローして、その他のプロジェクトや技術コンテンツをチェック：</p>
              <div className="social-grid">
                <a href="https://github.com/RakkoTV" target="_blank" rel="noopener noreferrer" className="social-card github">
                  <span className="social-icon">🐙</span>
                  <span className="social-name">GitHub</span>
                  <span className="social-handle">@RakkoTV</span>
                  <span className="social-stats">⭐ 3 Stars</span>
                </a>

                <a href="https://www.linkedin.com/in/ramiro-silva/" target="_blank" rel="noopener noreferrer" className="social-card linkedin">
                  <span className="social-icon">💼</span>
                  <span className="social-name">LinkedIn</span>
                  <span className="social-handle">@ramiro-silva</span>
                  <span className="social-stats">👥 449件の連絡先</span>
                </a>

                <a href="https://www.instagram.com/Rakko.Tech" target="_blank" rel="noopener noreferrer" className="social-card instagram">
                  <span className="social-icon">📸</span>
                  <span className="social-name">Instagram</span>
                  <span className="social-handle">@Rakko.Tech</span>
                  <span className="social-stats">👥 6666人のフォロワー</span>
                </a>

                <a href="https://www.twitch.tv/RakkoTech" target="_blank" rel="noopener noreferrer" className="social-card twitch">
                  <span className="social-icon">🎮</span>
                  <span className="social-name">Twitch</span>
                  <span className="social-handle">@RakkoTech</span>
                  <span className="social-stats">👥 8800人のフォロワー</span>
                </a>

                <a href="https://www.x.com/RakkoTech" target="_blank" rel="noopener noreferrer" className="social-card x">
                  <span className="social-icon">✖️</span>
                  <span className="social-name">X</span>
                  <span className="social-handle">@RakkoTech</span>
                  <span className="social-stats">👥 245人のフォロワー</span>
                </a>

                <a href="https://www.threads.net/@rakko.tech" target="_blank" rel="noopener noreferrer" className="social-card threads">
                  <span className="social-icon">🧵</span>
                  <span className="social-name">Threads</span>
                  <span className="social-handle">@rakko.tech</span>
                  <span className="social-stats">👥 125人のフォロワー</span>
                </a>

                <a href="https://bsky.app/profile/rakkotech.bsky.social" target="_blank" rel="noopener noreferrer" className="social-card bluesky">
                  <span className="social-icon">🦋</span>
                  <span className="social-name">BlueSky</span>
                  <span className="social-handle">@rakkotech.bsky.social</span>
                  <span className="social-stats">👥 2人のフォロワー</span>
                </a>

                <a href="https://www.facebook.com/RakkoTech" target="_blank" rel="noopener noreferrer" className="social-card facebook">
                  <span className="social-icon">👍</span>
                  <span className="social-name">Facebook</span>
                  <span className="social-handle">@RakkoTech</span>
                  <span className="social-stats">👥 2100人のフォロワー</span>
                </a>

                <a href="https://www.youtube.com/@RakkoTech" target="_blank" rel="noopener noreferrer" className="social-card youtube">
                  <span className="social-icon">📺</span>
                  <span className="social-name">YouTube</span>
                  <span className="social-handle">@RakkoTech</span>
                  <span className="social-stats">👥 131人のチャンネル登録者</span>
                </a>

                <a href="https://www.tiktok.com/RakkoTech" target="_blank" rel="noopener noreferrer" className="social-card tiktok">
                  <span className="social-icon">🎵</span>
                  <span className="social-name">TikTok</span>
                  <span className="social-handle">@RakkoTech</span>
                  <span className="social-stats">👥 35人のフォロワー</span>
                </a>

                <a href="https://kick.com/rakkotech/about" target="_blank" rel="noopener noreferrer" className="social-card kick">
                  <span className="social-icon">⚽</span>
                  <span className="social-name">Kick</span>
                  <span className="social-handle">@rakkotech</span>
                  <span className="social-stats">👥 0人のフォロワー</span>
                </a>
              </div>

              <div className="donation-section">
                <h4>❤️ プロジェクトをサポート</h4>
                <p>このアプリケーションを気に入っていただけた場合、開発を続けるために寄付をご検討ください：</p>
                <a
                  href="https://www.paypal.com/cgi-bin/webscr?cmd=_donations&business=ramiro.silva.1993%40gmail.com&item_name=PC+Cleaner+Donation&currency_code=USD"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="donation-button"
                >
                  <span className="donation-icon">💳</span>
                  <span className="donation-text">PayPalで寄付</span>
                  <span className="donation-heart">❤️</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
