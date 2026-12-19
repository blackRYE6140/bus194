import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        data-testid="pwa-install-btn"
        onClick={() => {
          void install();
        }}
        aria-label="Installer Bus 194 sur l'écran d'accueil"
        className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-sky-400/60 bg-sky-500/20 px-2.5 py-1.5 text-[11px] font-extrabold text-sky-200 transition-colors hover:bg-sky-500/30"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Installer</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          data-testid="pwa-ios-install-btn"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Comment installer Bus 194 sur iPhone ou iPad"
          className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-sky-400/60 bg-sky-500/20 px-2.5 py-1.5 text-[11px] font-extrabold text-sky-200 transition-colors hover:bg-sky-500/30"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Installer</span>
        </button>

        {showIOSGuide && (
          <div
            className="safe-hud-pad fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#0b1120] p-5 shadow-2xl">
              <div className="flex items-start justify-between gap-2">
                <h3 id="ios-install-title" className="font-display text-lg font-extrabold uppercase text-white">
                  Installer Bus 194
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Fermer"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-slate-800 text-slate-200"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-3 space-y-2.5 text-sm text-slate-200">
                <li className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500 text-xs font-extrabold text-slate-950">
                    1
                  </span>
                  <span>
                    Appuyez sur le bouton <strong className="inline-flex items-center gap-1 text-sky-300"><Share className="inline h-3.5 w-3.5" aria-hidden="true" /> Partager</strong> dans la barre de Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500 text-xs font-extrabold text-slate-950">
                    2
                  </span>
                  <span>
                    Faites défiler puis choisissez <strong>« Sur l’écran d’accueil »</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 min-h-[44px] w-full rounded-xl bg-amber-500 px-4 py-2 text-sm font-extrabold uppercase text-slate-950 hover:bg-amber-400"
              >
                Compris
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
