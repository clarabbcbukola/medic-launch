from pathlib import Path

p = Path(r"E:\MEDIC-LAUNCH\src\components\HomeLauncherView.tsx")
lines = p.read_text(encoding="utf-8").splitlines()

for i in range(1120, min(1205, len(lines))):
    print(f"{i + 1}: {lines[i]}")