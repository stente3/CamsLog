/**
 * Minimal test screen proving the wireframe design tokens are wired into Tailwind.
 * It is replaced by the real app shell in later stages.
 */
export function TokenPreviewScreen() {
  return (
    <main className="min-h-screen bg-background px-page-margin py-section text-on-background">
      <section className="flex flex-col gap-gutter-lg rounded-lg bg-surface-container p-gutter-xl">
        <p className="font-mono text-mono-md text-accent">CAMSLOG · TOKEN PREVIEW</p>
        <h1 className="font-display text-display-lg-mobile text-on-surface">Train log</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Design tokens from the wireframes applied through Tailwind CSS.
        </p>
        <div className="flex gap-gutter-md">
          <button
            type="button"
            className="min-h-12 rounded-md bg-primary px-gutter-lg text-label-lg text-on-primary"
          >
            Primary
          </button>
          <button
            type="button"
            className="min-h-12 rounded-md bg-success px-gutter-lg text-label-lg text-on-success"
          >
            Success
          </button>
          <button
            type="button"
            className="min-h-12 rounded-md bg-error px-gutter-lg text-label-lg text-on-error"
          >
            Error
          </button>
        </div>
      </section>
    </main>
  );
}
