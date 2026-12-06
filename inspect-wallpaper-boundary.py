from pathlib import Path

path = Path(r"E:\MEDIC-LAUNCH\android\app\src\main\java\com\mediclaunch\app\MainActivity.java")
lines = path.read_text(encoding="utf-8-sig").splitlines()

for i, line in enumerate(lines):
    if "setBuiltInWallpaper" in line or "setSelectedPhotoWallpaper" in line or "protected void onCreate" in line:
        start = max(0, i - 5)
        end = min(len(lines), i + 48)

        print("\n" + "=" * 65)
        print(f"CODE AROUND LINE {i + 1}")
        print("=" * 65)

        for j in range(start, end):
            print(f"{j + 1:4}: {lines[j]}")