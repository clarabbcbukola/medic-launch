
from pathlib import Path

path = Path(r"E:\MEDIC-LAUNCH\src\components\ThemesView.tsx")
source = path.read_text(encoding="utf-8-sig")

old_import = "import React, { useMemo, useState } from 'react';"
new_import = "import React, { useEffect, useMemo, useState } from 'react';"

if source.count(old_import) != 1:
    raise SystemExit("ERROR: React import not found exactly once. No changes made.")

state_marker = "  const [wallpaperCat, setWallpaperCat] = useState<string>('All');"

if source.count(state_marker) != 1:
    raise SystemExit("ERROR: Wallpaper category state not found. No changes made.")

new_state = """  const [wallpaperCat, setWallpaperCat] = useState<string>('All');
  const [selectedPhotoPreview, setSelectedPhotoPreview] = useState<string | null>(null);
  const [wallpaperTarget, setWallpaperTarget] = useState<'home' | 'lock' | 'both'>('home');

  useEffect(() => {
    const handlePhotoSelected = (event: Event) => {
      const photoEvent = event as CustomEvent<{ preview?: string }>;
      if (photoEvent.detail?.preview) {
        setSelectedPhotoPreview(photoEvent.detail.preview);
      }
    };

    window.addEventListener('medic-wallpaper-photo-selected', handlePhotoSelected);

    return () => {
      window.removeEventListener('medic-wallpaper-photo-selected', handlePhotoSelected);
    };
  }, []);"""

source = source.replace(old_import, new_import, 1)
source = source.replace(state_marker, new_state, 1)

path.write_text(source, encoding="utf-8")

print("SUCCESS: Photo preview state and Android event listener added.")
