
from pathlib import Path

path = Path(r"E:\MEDIC-LAUNCH\src\components\ThemesView.tsx")
source = path.read_text(encoding="utf-8-sig")

marker = "          {/* Healthcare Wallpapers Gallery */}"

if source.count(marker) != 1:
    raise SystemExit("ERROR: Gallery insertion point not found exactly once. No changes made.")

section = """          {/* Android System Wallpaper Controls */}
          {window.MedicLauncher?.isAndroid() && (
            <div className="p-5 rounded-3xl bg-[var(--ml-surface)] border border-[var(--ml-border)] space-y-4">
              <div>
                <h2 className="text-sm font-bold text-[var(--ml-text)]">
                  Android System Wallpaper
                </h2>
                <p className="text-xs text-[var(--ml-text-muted)] mt-1">
                  Set a wallpaper that remains visible behind your Medic Launch screens.
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[var(--ml-text)]">
                  Apply wallpaper to
                </label>
                <select
                  value={wallpaperTarget}
                  onChange={(event) => setWallpaperTarget(event.target.value as 'home' | 'lock' | 'both')}
                  className="w-full rounded-xl px-3 py-3 text-sm bg-[var(--ml-surface-muted)] text-[var(--ml-text)] border border-[var(--ml-border)]"
                >
                  <option value="home">Home screen</option>
                  <option value="lock">Lock screen</option>
                  <option value="both">Home and Lock screens</option>
                </select>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => window.MedicLauncher?.pickWallpaper('home')}
                  className="w-full rounded-xl px-4 py-3 text-sm font-semibold bg-[var(--ml-accent)] text-white"
                >
                  Choose photo from phone
                </button>

                {selectedPhotoPreview && (
                  <div className="space-y-3">
                    <img
                      src={selectedPhotoPreview}
                      alt="Selected wallpaper preview"
                      className="w-full h-48 object-cover rounded-xl border border-[var(--ml-border)]"
                    />
                    <button
                      type="button"
                      onClick={() => window.MedicLauncher?.setSelectedPhotoWallpaper(wallpaperTarget)}
                      className="w-full rounded-xl px-4 py-3 text-sm font-semibold bg-emerald-600 text-white"
                    >
                      Set selected photo as system wallpaper
                    </button>
                  </div>
                )}
              </div>

              <div className="border-t border-[var(--ml-border)] pt-4 space-y-2">
                <p className="text-xs font-semibold text-[var(--ml-text)]">
                  Use the selected built-in wallpaper
                </p>
                <button
                  type="button"
                  disabled={activeWallpaper.kind !== 'image'}
                  onClick={() => window.MedicLauncher?.setBuiltInWallpaper(activeWallpaper.id, wallpaperTarget)}
                  className="w-full rounded-xl px-4 py-3 text-sm font-semibold bg-[var(--ml-surface-muted)] text-[var(--ml-text)] border border-[var(--ml-border)] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Set built-in wallpaper on Android
                </button>
                <p className="text-[11px] text-[var(--ml-text-muted)]">
                  Gradient wallpapers are available inside Medic Launch but cannot be applied as Android system wallpapers.
                  Applying a system wallpaper does not automatically save your launcher theme. Use Apply Preview to Launcher for that.
                </p>
              </div>
            </div>
          )}

"""

source = source.replace(marker, section + marker, 1)
path.write_text(source, encoding="utf-8")

print("SUCCESS: Android system wallpaper controls added to ThemesView.")
