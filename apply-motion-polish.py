
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parent
updates = {}

def load_file(relative_path):
    path = ROOT / relative_path
    if relative_path not in updates:
        updates[relative_path] = path.read_text(encoding="utf-8")
    return updates[relative_path]

def replace_once(relative_path, old, new, description):
    content = load_file(relative_path)
    count = content.count(old)

    if count != 1:
        raise RuntimeError(
            f"{description}: expected 1 match, found {count}. "
            "No source files have been changed."
        )

    updates[relative_path] = content.replace(old, new, 1)
    print("Prepared:", description)


home = "src/components/HomeLauncherView.tsx"
icon_file = "src/components/AppIconTile.tsx"
css_file = "src/index.css"

# HOME SCREEN
replace_once(
    home,
    '<div className="min-h-[100dvh] w-full flex flex-col justify-between px-4 pt-10 pb-8 text-white">',
    '<div className="min-h-[100dvh] w-full flex flex-col justify-between px-4 pt-10 pb-8 text-white ml-home-stage">',
    "Home entrance"
)

replace_once(
    home,
    '<div className={`grid ${gridColsClass} gap-x-2 gap-y-7 flex-1 content-center`}>',
    '<div className={`grid ${gridColsClass} gap-x-2 gap-y-7 flex-1 content-center ml-home-icon-grid`}>',
    "Home icon animation"
)

# CLINICAL DASHBOARD
replace_once(
    home,
    '<div className="fixed inset-0 z-40 h-[100dvh] overflow-y-auto bg-black/25 backdrop-blur-xl text-white">',
    '<div className="fixed inset-0 z-40 h-[100dvh] overflow-y-auto bg-black/25 backdrop-blur-xl text-white ml-screen-enter-left">',
    "Dashboard transition"
)

# WIDGETS SCREEN
replace_once(
    home,
    '<div className={`fixed inset-0 z-40 h-[100dvh] overflow-y-auto ${isAndroidLauncher ? "bg-black/25 backdrop-blur-xl text-white" : "bg-[var(--ml-bg)] text-[var(--ml-text)]"}`}>',
    '<div className={`fixed inset-0 z-40 h-[100dvh] overflow-y-auto ${isAndroidLauncher ? "bg-black/25 backdrop-blur-xl text-white" : "bg-[var(--ml-bg)] text-[var(--ml-text)]"} ml-screen-enter-right`}>',
    "Widgets transition"
)

replace_once(
    home,
    '<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">\n              {isWidgetEnabled(\'widget-clock\') && (',
    '<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 ml-widget-stagger">\n              {isWidgetEnabled(\'widget-clock\') && (',
    "Widget entrance effects"
)

replace_once(
    home,
    '<p className="text-sm leading-relaxed">{NIGERIA_CLINICAL_TIPS[tipIndex]}</p>',
    '<p key={tipIndex} className="text-sm leading-relaxed ml-live-update">{NIGERIA_CLINICAL_TIPS[tipIndex]}</p>',
    "Clinical tip update animation"
)

# EMERGENCY
replace_once(
    home,
    '<div className="fixed inset-0 z-40 h-[100dvh] overflow-y-auto bg-black/25 backdrop-blur-xl">',
    '<div className="fixed inset-0 z-40 h-[100dvh] overflow-y-auto bg-black/25 backdrop-blur-xl ml-screen-enter-right">',
    "Emergency transition"
)

# APP DRAWER
replace_once(
    home,
    '${isAndroidLauncher ? "bg-black/25 backdrop-blur-xl" : "bg-[var(--ml-bg)]"}',
    '${isAndroidLauncher ? "bg-black/25 backdrop-blur-xl" : "bg-[var(--ml-bg)]"} ml-screen-enter-up',
    "App Drawer transition"
)

# APP ICONS
replace_once(
    icon_file,
    'className={`${sizeClass} ${shapeClass} flex items-center justify-center transition-transform duration-150 group-hover:scale-105 group-active:scale-95`}',
    'className={`${sizeClass} ${shapeClass} ml-icon-tile flex items-center justify-center`}',
    "Icon entrance and touch feedback"
)

# SHARED ANIMATION CSS
css = load_file(css_file)

marker = "/* Medic Launch motion polish v1 */"
if marker in css:
    raise RuntimeError("Motion polish CSS already exists. No source files changed.")

motion_css = r"""

/* Medic Launch motion polish v1 */

:root {
  --ml-motion-fast: 180ms;
  --ml-motion-standard: 280ms;
  --ml-motion-enter: 380ms;
  --ml-motion-ease: cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes ml-screen-from-left {
  from { opacity: 0; transform: translate3d(-20px, 0, 0) scale(.992); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

@keyframes ml-screen-from-right {
  from { opacity: 0; transform: translate3d(20px, 0, 0) scale(.992); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

@keyframes ml-screen-from-bottom {
  from { opacity: 0; transform: translate3d(0, 20px, 0) scale(.992); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

@keyframes ml-home-settle {
  from { opacity: .75; transform: translate3d(0, 8px, 0) scale(.995); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

@keyframes ml-widget-enter {
  from { opacity: 0; transform: translate3d(0, 14px, 0) scale(.985); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

@keyframes ml-icon-enter {
  from { opacity: 0; transform: translate3d(0, 9px, 0) scale(.91); }
  to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
}

@keyframes ml-live-update {
  from { opacity: 0; transform: translate3d(0, 5px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}

/* Screen transitions */

.ml-screen-enter-left {
  animation: ml-screen-from-left var(--ml-motion-enter) var(--ml-motion-ease) both;
}

.ml-screen-enter-right {
  animation: ml-screen-from-right var(--ml-motion-enter) var(--ml-motion-ease) both;
}

.ml-screen-enter-up {
  animation: ml-screen-from-bottom var(--ml-motion-enter) var(--ml-motion-ease) both;
}

.ml-home-stage {
  animation: ml-home-settle 420ms var(--ml-motion-ease) both;
}

/* Widget entrance and responsive feedback */

.ml-widget-stagger > section {
  animation: ml-widget-enter 430ms var(--ml-motion-ease) both;
  transition: transform var(--ml-motion-standard) var(--ml-motion-ease),
              box-shadow var(--ml-motion-standard) var(--ml-motion-ease),
              border-color var(--ml-motion-standard) var(--ml-motion-ease);
}

.ml-widget-stagger > section:nth-child(2) { animation-delay: 55ms; }
.ml-widget-stagger > section:nth-child(3) { animation-delay: 100ms; }
.ml-widget-stagger > section:nth-child(4) { animation-delay: 145ms; }

/* Home icon entrance */

.ml-home-icon-grid > button {
  animation: ml-icon-enter 390ms var(--ml-motion-ease) both;
}

.ml-home-icon-grid > button:nth-child(2) { animation-delay: 35ms; }
.ml-home-icon-grid > button:nth-child(3) { animation-delay: 70ms; }
.ml-home-icon-grid > button:nth-child(4) { animation-delay: 105ms; }
.ml-home-icon-grid > button:nth-child(n+5) { animation-delay: 140ms; }

.ml-icon-tile {
  transform: translateZ(0);
  transition: transform var(--ml-motion-standard) var(--ml-motion-ease),
              filter var(--ml-motion-standard) var(--ml-motion-ease),
              box-shadow var(--ml-motion-standard) var(--ml-motion-ease);
}

/* Live clinical pearl updates */

.ml-live-update {
  animation: ml-live-update 260ms var(--ml-motion-ease) both;
}

/* Button feedback */

.medic-android-launcher button:not(:disabled) {
  transition: background-color var(--ml-motion-fast) ease,
              border-color var(--ml-motion-fast) ease,
              color var(--ml-motion-fast) ease,
              opacity var(--ml-motion-fast) ease,
              box-shadow var(--ml-motion-fast) ease,
              transform var(--ml-motion-fast) var(--ml-motion-ease),
              filter var(--ml-motion-fast) ease;
}

.medic-android-launcher button:not(:disabled):active {
  transform: scale(.985);
}

.medic-android-launcher button:active .ml-icon-tile {
  transform: scale(.94);
}

.medic-android-launcher button:focus-visible {
  outline: 2px solid var(--ml-accent);
  outline-offset: 3px;
}

@media (hover: hover) and (pointer: fine) {
  .medic-android-launcher button:not(:disabled):hover {
    filter: brightness(1.035);
  }

  .medic-android-launcher button:hover .ml-icon-tile {
    transform: translate3d(0, -2px, 0) scale(1.04);
  }

  .medic-android-launcher .ml-widget-stagger > section:hover {
    transform: translateY(-2px);
  }
}

/* Reduced-motion accessibility */

@media (prefers-reduced-motion: reduce) {
  .ml-screen-enter-left,
  .ml-screen-enter-right,
  .ml-screen-enter-up,
  .ml-home-stage,
  .ml-widget-stagger > section,
  .ml-home-icon-grid > button,
  .ml-live-update {
    animation: none !important;
  }

  .ml-icon-tile,
  .ml-widget-stagger > section,
  .medic-android-launcher button:not(:disabled) {
    transition: none !important;
  }

  .medic-android-launcher button:not(:disabled):active,
  .medic-android-launcher button:active .ml-icon-tile {
    transform: none !important;
  }
}
"""

updates[css_file] = css.rstrip() + "\n" + motion_css

# All replacements have been validated before writing.
print("\nAll source locations validated.")
print("Creating backups and applying changes...\n")

for relative_path, content in updates.items():
    path = ROOT / relative_path

    backup = path.with_name(path.name + ".before-motion-polish.bak")
    number = 2

    while backup.exists():
        backup = path.with_name(
            path.name + f".before-motion-polish-{number}.bak"
        )
        number += 1

    shutil.copy2(path, backup)
    path.write_text(content, encoding="utf-8")

    print("Updated:", relative_path)
    print("Backup:", backup.name)

print("\nSUCCESS: Motion enhancements applied.")
print("Existing wallpaper and translucent widget backgrounds were preserved.")
