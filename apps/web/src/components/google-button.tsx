import { GoogleIcon } from './icons';

export function GoogleButton({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="flex items-center gap-4 text-xs text-muted">
        <span className="h-px flex-1 bg-line" />
        OR
        <span className="h-px flex-1 bg-line" />
      </div>
      <button
        type="button"
        disabled
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-line py-3 text-sm font-medium"
      >
        <GoogleIcon />
        {children}
        <span className="text-xs text-muted">(coming soon)</span>
      </button>
    </>
  );
}
