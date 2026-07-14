import { BarChart3, Github, ExternalLink, Database, BookOpen, CheckCircle2, Copy, HardDrive } from 'lucide-react';
import { useState, useEffect } from 'react';

export const Header = ({ viewSource, setViewSource, activeDataset, activeDatasetId, setActiveDatasetId, currentViewDatasets, loading, loadDatasetFromDriveFolder, showDocs, setShowDocs }) => {
  const [driveFolderUrl, setDriveFolderUrl] = useState('');
  const [driveHelperUrl, setDriveHelperUrl] = useState(() => localStorage.getItem('designExplorerDriveHelperUrl') || '');
  const [copyLabel, setCopyLabel] = useState('Copy Link');
  const [shareNoticeVisible, setShareNoticeVisible] = useState(false);

  const handleClickOutside = (e) => {
    if (!e.target.closest('.export-menu-container') && !e.target.closest('.docs-button') && !e.target.closest('.docs-modal')) {
      setShowDocs(false);
    }
  };

  useEffect(() => {
    if (showDocs) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showDocs]);

  const handleLoadDriveFolder = async (e) => {
    e.preventDefault();
    if (!driveFolderUrl.trim() || !driveHelperUrl.trim() || !loadDatasetFromDriveFolder) return;
    localStorage.setItem('designExplorerDriveHelperUrl', driveHelperUrl.trim());
    await loadDatasetFromDriveFolder(driveFolderUrl.trim(), driveHelperUrl.trim());
  };

  const getShareUrl = () => {
    if (!activeDataset?.sourceUrl) return '';
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    if (activeDataset.type === 'drive') {
      url.searchParams.set('drive', activeDataset.sourceUrl);
      if (activeDataset.helperUrl) url.searchParams.set('helper', activeDataset.helperUrl);
    } else {
      url.searchParams.set('csv', activeDataset.sourceUrl);
    }
    if (activeDataset.name) url.searchParams.set('name', activeDataset.name);
    if (activeDataset.assetBaseUrl) url.searchParams.set('assets', activeDataset.assetBaseUrl);
    return url.toString();
  };

  const handleCopyShareUrl = async () => {
    const shareUrl = getShareUrl();
    if (!shareUrl) return;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyLabel('Copied');
      setShareNoticeVisible(true);
      window.setTimeout(() => setCopyLabel('Copy Link'), 1500);
      window.setTimeout(() => setShareNoticeVisible(false), 4200);
    } catch {
      window.prompt('Copy this project link:', shareUrl);
    }
  };

  return (
    <>
    <header className="flex items-center justify-between px-6 py-5 bg-white border-b border-zinc-200 shadow-sm z-20 shrink-0">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-zinc-900 rounded text-white shadow-sm">
            <BarChart3 size={20} strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-zinc-900 tracking-tight">Design Explorer</h1>
            <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-medium">A powerful tool for visualizing and exploring design data</p>
          </div>
        </div>
        <div className="flex items-center gap-2 ml-12">
          <button 
            onClick={() => setShowDocs(!showDocs)}
            className="docs-button flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-medium rounded-sm transition-colors border border-zinc-200"
            title="Documentation"
          >
            <BookOpen size={14} />
            Docs
          </button>
          <a 
            href="https://github.com/LoftyTao/design-explorer-react" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-medium rounded-sm transition-colors border border-zinc-200"
            title="GitHub Repository"
          >
            <Github size={14} />
            GitHub
          </a>
          <a 
            href="https://www.youtube.com/watch?v=X7hrUg71scE&t=28s" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-medium rounded-sm transition-colors border border-zinc-200"
            title="Tutorial"
          >
            <ExternalLink size={14} />
            Tutorial
          </a>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3 border-r border-zinc-200 pr-6">
          <div className="flex items-center gap-2">
            <Database size={16} className="text-zinc-400" />
            <select 
              value={activeDatasetId || ''} 
              onChange={(e) => setActiveDatasetId(e.target.value)}
              className="text-xs border border-zinc-200 rounded-sm px-2 py-1.5 bg-white focus:outline-none focus:border-zinc-400 min-w-[140px] text-zinc-700"
              disabled={currentViewDatasets.length === 0}
            >
              {currentViewDatasets.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
              {currentViewDatasets.length === 0 && <option value="" disabled>No datasets</option>}
            </select>
            
            {viewSource === 'drive' && (
              <form onSubmit={handleLoadDriveFolder} className="flex items-center gap-1.5 ml-1">
                <input
                  type="url"
                  value={driveFolderUrl}
                  onChange={(e) => setDriveFolderUrl(e.target.value)}
                  placeholder="Paste Google Drive folder link"
                  className="text-xs border border-zinc-200 rounded-sm px-2 py-1.5 bg-white focus:outline-none focus:border-zinc-400 w-[260px] text-zinc-700"
                  disabled={loading}
                />
                <input
                  type="url"
                  value={driveHelperUrl}
                  onChange={(e) => setDriveHelperUrl(e.target.value)}
                  placeholder="Apps Script helper URL"
                  className="text-xs border border-zinc-200 rounded-sm px-2 py-1.5 bg-white focus:outline-none focus:border-zinc-400 w-[210px] text-zinc-700"
                  disabled={loading}
                />
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium rounded-sm transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={loading || !driveFolderUrl.trim() || !driveHelperUrl.trim()}
                  title="Load a Google Drive folder"
                >
                  <HardDrive size={14} />
                  {loading ? "Loading..." : "Load"}
                </button>
                {activeDataset?.sourceUrl && (
                  <button
                    type="button"
                    onClick={handleCopyShareUrl}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-medium rounded-sm transition-colors border border-zinc-200"
                    title="Copy a shareable link to this linked CSV project"
                  >
                    <Copy size={14} />
                    {copyLabel}
                  </button>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </header>

    {shareNoticeVisible && (
      <div className="fixed top-24 right-6 z-50 max-w-sm rounded-xl border border-cyan-200 bg-white shadow-2xl shadow-cyan-950/10 p-4 animate-[fadeIn_180ms_ease-out]">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-full bg-cyan-50 p-1.5 text-cyan-600">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <div className="text-sm font-bold text-zinc-900">Design Explorer link copied</div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600">
              You can now send this Design Explorer to others. They’ll open the project directly in their browser.
            </p>
          </div>
        </div>
      </div>
    )}
    </>
  );
};
