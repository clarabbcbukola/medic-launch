
from pathlib import Path
import shutil

base = Path(r"E:\MEDIC-LAUNCH\src")

themes = base / "data" / "themes.ts"
types = base / "types" / "medic.ts"
app = base / "App.tsx"

files = [themes, types, app]
original = {p: p.read_text(encoding="utf-8-sig") for p in files}

theme_anchor = "  {\n    id: 'app-themes',"
type_anchor = "export type NavTab = 'home' | 'search' | 'calculators' | 'library' | 'themes';"
import_anchor = "import { ThemesView } from './components/ThemesView';"
render_anchor = "        {activeTab === 'themes' && ("

for label, content, anchor in [
    ("themes registry", original[themes], theme_anchor),
    ("navigation type", original[types], type_anchor),
    ("App imports", original[app], import_anchor),
    ("screen rendering", original[app], render_anchor),
]:
    if anchor not in content:
        raise SystemExit(f"STOP: {label} insertion point not found. No files changed.")

new_apps = """  {
    id: 'app-healthcare-directory',
    name: 'Healthcare Directory',
    shortLabel: 'Health Directory',
    category: 'nigeria',
    iconName: 'Building2',
    accentColor: '#0284C7',
    targetTab: 'healthcare-directory',
    pageIndex: 1,
  },
  {
    id: 'app-nigeria-medicine-search',
    name: 'Nigeria Medicine Search',
    shortLabel: 'Medicine Search',
    category: 'nigeria',
    iconName: 'Pill',
    accentColor: '#0D9488',
    targetTab: 'medicine-search',
    pageIndex: 1,
  },
"""

new_type = (
    "export type NavTab = 'home' | 'search' | 'calculators' | "
    "'library' | 'themes' | 'healthcare-directory' | 'medicine-search';"
)

new_imports = """import { ThemesView } from './components/ThemesView';
import { HealthcareDirectoryPage } from './features/healthcare-directory';
import { NigeriaMedicineSearchPage } from './features/nigeria-medicine-search';"""

new_screens = """        {activeTab === 'healthcare-directory' && <HealthcareDirectoryPage />}

        {activeTab === 'medicine-search' && <NigeriaMedicineSearchPage />}

"""

updated = {
    themes: original[themes].replace(theme_anchor, new_apps + theme_anchor, 1),
    types: original[types].replace(type_anchor, new_type, 1),
    app: original[app]
        .replace(import_anchor, new_imports, 1)
        .replace(render_anchor, new_screens + render_anchor, 1),
}

for p in files:
    if updated[p] == original[p]:
        raise SystemExit(f"STOP: No change detected in {p.name}. No files written.")

for p in files:
    backup = p.with_name(p.name + ".before-directory-medicine-integration.bak")
    shutil.copy2(p, backup)

for p in files:
    p.write_text(updated[p], encoding="utf-8")

print("SUCCESS: Both clinical apps have been integrated.")
print("Backups created for all three modified files.")
print("Emergency swipe logic and existing navigation buttons were not changed.")
