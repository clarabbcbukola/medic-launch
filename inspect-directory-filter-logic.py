
from pathlib import Path

base = Path(r"E:\MEDIC-LAUNCH\src")

targets = [
    base / "features" / "healthcare-directory" / "pages" / "HealthcareDirectoryPage.tsx",
    base / "features" / "healthcare-directory" / "types" / "directory.types.ts",
    base / "App.tsx",
]

for p in targets:
    if not p.exists():
        print(f"\nFILE NOT FOUND: {p}")
        continue

    lines = p.read_text(encoding="utf-8-sig").splitlines()
    print(f"\n========== {p} ==========")

    terms = (
        "initialCategory",
        "filterEmergency24h",
        "useState",
        "emergency24",
        "24-hour",
        "nearby",
        "distance",
        "location",
        "const [",
    )

    shown = set()
    for i, line in enumerate(lines):
        if any(term.lower() in line.lower() for term in terms):
            start = max(0, i - 3)
            end = min(len(lines), i + 6)
            if any(n in shown for n in range(start, end)):
                continue
            shown.update(range(start, end))
            print(f"\n--- lines {start+1}-{end} ---")
            for j in range(start, end):
                print(f"{j+1}: {lines[j]}")

print("\n========== INSPECTION COMPLETE ==========")
