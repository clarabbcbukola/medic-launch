from pathlib import Path
import shutil

files = [
    Path(r"E:\MEDIC-LAUNCH\src\App.tsx"),
    Path(r"E:\MEDIC-LAUNCH\src\components\HomeLauncherView.tsx")
]

old = "if (event.key !== 'Escape' && event.key !== 'Backspace') return;"
new = "if (event.key !== 'Escape') return;"

for path in files:
    source = path.read_text(encoding="utf-8-sig")

    if source.count(old) != 1:
        raise SystemExit(
            f"ERROR: Expected one keyboard condition in {path.name}. No changes made."
        )

for path in files:
    backup = path.with_name(path.name + ".backup-before-backspace-fix")
    shutil.copy2(path, backup)

    source = path.read_text(encoding="utf-8-sig")
    source = source.replace(old, new, 1)
    path.write_text(source, encoding="utf-8")

    print("FIXED:", path)
    print("BACKUP:", backup)

print("\nSUCCESS: Backspace no longer triggers launcher navigation.")
print("Android Back continues to use Escape.")