export interface ToastMessage {
  id: number;
  text: string;
}

/** Small status message at the bottom of the screen. */
export function Toast({ toast }: { toast: ToastMessage | null }) {
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      {toast && (
        <p
          key={toast.id}
          className="toast rounded-btn border border-term-line bg-term px-4 py-2.5 font-mono text-sm text-term-fg shadow-lg"
        >
          <span aria-hidden="true" className="text-term-prompt">
            ✓{" "}
          </span>
          {toast.text}
        </p>
      )}
    </div>
  );
}
