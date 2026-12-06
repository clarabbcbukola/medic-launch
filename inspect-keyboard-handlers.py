from pathlib import Path

root = Path(r"E:\MEDIC-LAUNCH\src")

terms = [
    "handleLauncherBack",
    "addEventListener('keydown'",
    'addEventListener("keydown"',
    "Backspace",
    "Escape"
]

for path in root.rglob("*"):
    if path.suffix not in (".tsx", ".ts", ".jsx", ".js"):
        continue

    try:
        lines = path.read_text(encoding="utf-8").splitlines()
    except Exception:
        continue

    matches = [
        i for i, line in enumerate(lines)
        if any(term in line for term in terms)
    ]

    if matches:
        print("\n" + "=" * 65)
        print(path)
        print("=" * 65)

        shown = set()
        for i in matches:
            for j in range(max(0, i - 5), min(len(lines), i + 9)):
                if j not in shown:
                    print(f"{j + 1:4}: {lines[j]}")
                    shown.add(j)