
from pathlib import Path

base = Path(r"E:\MEDIC-LAUNCH\src")

checks = [
    (
        base / "components" / "HomeLauncherView.tsx",
        ["interface HomeLauncherViewProps", "type HomeLauncherViewProps", "export const HomeLauncherView", "<EmergencyPage"],
        15, 35
    ),
    (
        base / "App.tsx",
        ["<HomeLauncherView", "const handleNavigateTab", "healthcare-directory"],
        12, 30
    ),
    (
        base / "features" / "healthcare-directory",
        ["export type ProviderCategory", "type ProviderCategory", "ProviderCategory ="],
        8, 20
    ),
]

for path, anchors, before, after in checks:
    files = [path] if path.is_file() else list(path.rglob("*.ts")) + list(path.rglob("*.tsx"))
    for file in files:
        lines = file.read_text(encoding="utf-8-sig").splitlines()
        for i, line in enumerate(lines):
            if any(anchor in line for anchor in anchors):
                print(f"\n========== {file} : line {i+1} ==========")
                for j in range(max(0, i-before), min(len(lines), i+after)):
                    print(f"{j+1}: {lines[j]}")

print("\n========== INSPECTION COMPLETE ==========")
