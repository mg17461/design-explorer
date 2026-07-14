import { FolderOpen, FileText, Image, Link2 } from 'lucide-react';

export const EmptyState = ({ title, description }) => {
  return (
    <div className="flex-1 flex items-center justify-center p-12">
      <div className="text-center max-w-2xl">
        <div className="flex justify-center gap-6 mb-8">
          <div className="p-4 rounded-full bg-zinc-100">
            <FolderOpen size={48} className="text-zinc-400" />
          </div>
          <div className="p-4 rounded-full bg-zinc-100">
            <FileText size={48} className="text-zinc-400" />
          </div>
          <div className="p-4 rounded-full bg-zinc-100">
            <Image size={48} className="text-zinc-400" />
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-3 text-zinc-900">
          {title || 'No Data Available'}
        </h2>

        {description && (
          <p className="text-sm text-zinc-600 mb-4 leading-relaxed">
            {description}
          </p>
        )}

        <p className="text-sm text-zinc-600 mb-6 leading-relaxed">
          Put the Pollination output in one Google Drive folder: <strong>data.csv</strong> and all referenced images at the same level. Then set the folder to <strong>Anyone with the link can view</strong> and paste the folder link above.
        </p>

        <div className="bg-zinc-50 rounded-lg p-6 border border-zinc-200">
          <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider mb-4">Required Drive Folder</h3>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-zinc-200 rounded">
                <FileText size={20} className="text-zinc-600" />
              </div>
              <div className="text-left">
                <div className="text-sm font-medium text-zinc-900">data.csv</div>
                <div className="text-xs text-zinc-600">The Pollination results file, including image filename columns like img:Perspective</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-zinc-200 rounded">
                <Image size={20} className="text-zinc-600" />
              </div>
              <div className="text-left">
                <div className="text-sm font-medium text-zinc-900">Images</div>
                <div className="text-xs text-zinc-600">All PNG/JPG files referenced by data.csv, stored beside it in the same folder</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 bg-zinc-200 rounded">
                <Link2 size={20} className="text-zinc-600" />
              </div>
              <div className="text-left">
                <div className="text-sm font-medium text-zinc-900">Public link access</div>
                <div className="text-xs text-zinc-600">The folder must be shared as Anyone with the link can view</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-zinc-500">
          <span>Need help?</span>
          <a
            href="https://www.youtube.com/watch?v=X7hrUg71scE&t=28s"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-600 hover:text-cyan-700 font-medium underline"
          >
            View Tutorial
          </a>
        </div>
      </div>
    </div>
  );
};
