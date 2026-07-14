import { HardDrive, Loader2 } from 'lucide-react';

export const LoadingState = ({ title = 'Loading Design Explorer', description = 'Reading data.csv and preparing the project images from Google Drive.' }) => {
  return (
    <div className="flex min-h-[560px] flex-col items-center justify-center p-12 text-center">
      <div className="relative mb-8">
        <div className="absolute inset-0 rounded-full bg-cyan-200/50 blur-2xl animate-pulse" />
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-cyan-100 bg-white shadow-xl shadow-cyan-950/10">
          <HardDrive size={34} className="text-cyan-700" strokeWidth={1.6} />
          <Loader2 size={22} className="absolute -right-1 -top-1 animate-spin rounded-full bg-white p-0.5 text-zinc-900" />
        </div>
      </div>

      <h2 className="text-2xl font-bold tracking-tight text-zinc-900">{title}</h2>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-600">{description}</p>

      <div className="mt-8 flex gap-1.5">
        <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-600 [animation-delay:-0.2s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-600 [animation-delay:-0.1s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-600" />
      </div>
    </div>
  );
};
