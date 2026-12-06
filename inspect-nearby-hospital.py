
from pathlib import Path

base = Path(r"E:\MEDIC-LAUNCH\src")

print("\n========== EMERGENCY CALLBACK REFERENCES ==========")

for p in (base / "features" / "emergency").rglob("*.tsx"):
    lines = p.read_text(encoding="utf-8-sig").splitlines()
    matches = [
        i for i, line in enumerate(lines)
        if "onOpenNearbyHospitals" in line
        or "Nearby Hospital" in line
        or "Nearby Hospitals" in line
    ]
    for i in matches:
        print(f"\n--- {p} : line {i+1} ---")
        for j in range(max(0, i-8), min(len(lines), i+12)):
            print(f"{j+1}: {lines[j]}")

print("\n========== EMERGENCY PAGE RENDERING ==========")

p = base / "components" / "HomeLauncherView.tsx"
lines = p.read_text(encoding="utf-8-sig").splitlines()

for i, line in enumerate(lines):
    if "<EmergencyPage" in line:
        print(f"\n--- {p} : line {i+1} ---")
        for j in range(max(0, i-12), min(len(lines), i+15)):
            print(f"{j+1}: {lines[j]}")

print("\n========== APP DIRECTORY SCREEN ==========")

p = base / "App.tsx"
lines = p.read_text(encoding="utf-8-sig").splitlines()

for i, line in enumerate(lines):
    if "healthcare-directory" in line:
        print(f"\n--- {p} : line {i+1} ---")
        for j in range(max(0, i-5), min(len(lines), i+8)):
            print(f"{j+1}: {lines[j]}")

print("\n========== INSPECTION COMPLETE ==========")
