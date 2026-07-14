import { X } from 'lucide-react';

const Bullet = ({ children }) => (
  <li className="flex items-start gap-2">
    <span className="text-cyan-600 font-bold">-</span>
    <span>{children}</span>
  </li>
);

export const DocsModal = ({ visible, onClose }) => {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="docs-modal bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-zinc-50/50">
          <h2 className="text-lg font-bold text-zinc-900">Quick Guide</h2>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-full transition-colors"
            title="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <div className="space-y-6">
            <section>
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-3">Getting Started</h3>
              <ul className="space-y-2 text-sm text-zinc-700">
                <li className="flex items-start gap-2">
                  <span className="text-cyan-600 font-bold">1.</span>
                  <span>Create a <strong>Google Drive</strong> project folder containing <strong>data.csv</strong> and the referenced images.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-600 font-bold">2.</span>
                  <span>Set the folder sharing to <strong>Anyone with the link can view</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-600 font-bold">3.</span>
                  <span>Paste the Google Drive folder link, then load the project.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-600 font-bold">4.</span>
                  <span>Use <strong>Copy Link</strong> after loading the project; clients open that link directly in their browser.</span>
                </li>
              </ul>
            </section>

            <section>
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-3">Parallel Coordinates</h3>
              <ul className="space-y-2 text-sm text-zinc-700">
                <Bullet><strong>Click and drag</strong> on any column to create a filter range</Bullet>
                <Bullet><strong>Click</strong> on an existing filter to remove it</Bullet>
                <Bullet>Use the <strong>Color</strong> dropdown to color lines by any data column</Bullet>
                <Bullet>Adjust the <strong>Legend</strong> position: top, bottom, left, or right</Bullet>
                <Bullet><strong>Export</strong> the chart as PNG or JPG image</Bullet>
              </ul>
            </section>

            <section>
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-3">Visual Gallery</h3>
              <ul className="space-y-2 text-sm text-zinc-700">
                <Bullet>Browse thumbnails in the <strong>left panel</strong></Bullet>
                <Bullet>View full-size images in the <strong>right panel</strong></Bullet>
                <Bullet>Use the <strong>Source</strong> dropdown to switch between image columns</Bullet>
                <Bullet>Click thumbnails to select items and sync with the table</Bullet>
              </ul>
            </section>

            <section>
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-3">Data Table</h3>
              <ul className="space-y-2 text-sm text-zinc-700">
                <Bullet><strong>Click</strong> column headers to sort data</Bullet>
                <Bullet><strong>Click again</strong> to toggle sort direction</Bullet>
                <Bullet>Multiple sorts are supported: click multiple columns</Bullet>
                <Bullet><strong>Click</strong> row checkboxes to select items</Bullet>
              </ul>
            </section>

            <section>
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-3">Security Note</h3>
              <ul className="space-y-2 text-sm text-zinc-700">
                <Bullet>The app only reads folders that a user explicitly shares publicly.</Bullet>
                <Bullet>Do not publish confidential client data unless you are happy for anyone with the link to view it.</Bullet>
                <Bullet>Files stay in the user's own Google Drive; they are not copied into this website.</Bullet>
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
