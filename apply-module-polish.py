
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parent
changes = {}

def load(path):
    if path not in changes:
        changes[path] = (ROOT / path).read_text(encoding="utf-8")
    return changes[path]

def replace(path, old, new, description):
    content = load(path)
    count = content.count(old)

    if count != 1:
        raise RuntimeError(
            f"{description}: expected 1 match, found {count}. "
            "No files have been changed."
        )

    changes[path] = content.replace(old, new, 1)
    print("Prepared:", description)

# Shared Emergency and Healthcare Directory banner
replace(
    "src/shared/components/ModuleBanner.tsx",
    'className="p-5 sm:p-6 rounded-3xl bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4"',
    'className="p-5 sm:p-6 rounded-3xl bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4 ml-module-banner"',
    "Shared module banner"
)

# Healthcare Directory provider cards
replace(
    "src/features/healthcare-directory/components/ProviderCard.tsx",
    'className="w-full p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 hover:border-[#00A896] text-left flex flex-col justify-between gap-3.5 transition-all shadow-sm"',
    'className="w-full p-5 rounded-3xl bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 hover:border-[#00A896] text-left flex flex-col justify-between gap-3.5 shadow-sm ml-module-card"',
    "Healthcare provider card"
)

# Nigeria Medicine Search page spacing
medicine = "src/features/nigeria-medicine-search/pages/NigeriaMedicineSearchPage.tsx"

replace(
    medicine,
    'className="space-y-5 max-w-6xl mx-auto"',
    'className="space-y-6 max-w-6xl mx-auto"',
    "Medicine Search section spacing"
)

# Align Medicine Search heading panel with shared ModuleBanner
replace(
    medicine,
    'className="p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4"',
    'className="p-5 sm:p-6 rounded-3xl bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-4 ml-module-banner"',
    "Medicine Search banner styling"
)

replace(
    medicine,
    'text-xl font-extrabold text-[#102A43] dark:text-white',
    'text-xl sm:text-2xl font-bold tracking-tight text-[#102A43] dark:text-white',
    "Medicine Search heading hierarchy"
)

# Medicine request cards
replace(
    medicine,
    'className="w-full p-5 rounded-3xl bg-white/95 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 hover:border-[#00A896] text-left space-y-2.5 transition-all shadow-sm"',
    'className="w-full p-5 rounded-3xl bg-white/90 dark:bg-slate-900/85 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 hover:border-[#00A896] text-left space-y-2.5 shadow-sm ml-module-card"',
    "Medicine request card"
)

# Shared module-card interaction polish
css_path = "src/index.css"
css = load(css_path)

marker = "/* Medic Launch module consistency polish v1 */"
if marker in css:
    raise RuntimeError("Module polish CSS already exists. No files have changed.")

module_css = r"""

/* Medic Launch module consistency polish v1 */

.ml-module-banner {
  animation: ml-widget-enter 420ms var(--ml-motion-ease) both;
}

.ml-module-card {
  transform: translateZ(0);
  transition:
    transform var(--ml-motion-standard) var(--ml-motion-ease),
    border-color var(--ml-motion-standard) var(--ml-motion-ease),
    box-shadow var(--ml-motion-standard) var(--ml-motion-ease);
}

@media (hover: hover) and (pointer: fine) {
  .ml-module-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 28px -16px rgba(16, 42, 67, 0.28);
  }
}

.ml-module-card:active {
  transform: scale(0.995);
}

.ml-module-card:focus-visible {
  outline: 2px solid var(--ml-accent);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .ml-module-banner {
    animation: none !important;
  }

  .ml-module-card {
    transition: none !important;
    transform: none !important;
  }
}
"""

changes[css_path] = css.rstrip() + "\n" + module_css

# Validate all changes before touching source files
print("\nAll module styling locations validated.")
print("Creating backups...\n")

for relative_path, content in changes.items():
    path = ROOT / relative_path

    backup = path.with_name(path.name + ".before-module-polish.bak")
    number = 2

    while backup.exists():
        backup = path.with_name(
            path.name + f".before-module-polish-{number}.bak"
        )
        number += 1

    shutil.copy2(path, backup)
    path.write_text(content, encoding="utf-8")

    print("Updated:", relative_path)
    print("Backup:", backup.name)

print("\nSUCCESS: Module visual consistency polish applied.")
