from pathlib import Path
import shutil

path = Path(r"E:\MEDIC-LAUNCH\android\app\src\main\java\com\mediclaunch\app\MainActivity.java")
lines = path.read_text(encoding="utf-8-sig").splitlines()

photo = [i for i, s in enumerate(lines)
         if "public void setSelectedPhotoWallpaper" in s]
create = [i for i, s in enumerate(lines)
          if "protected void onCreate(Bundle savedInstanceState)" in s]

if len(photo) != 1 or len(create) != 1:
    raise SystemExit("ERROR: Method locations are not unique. No changes made.")

# Locate the annotation immediately before the photo method.
annotation = photo[0] - 1
while annotation >= 0 and not lines[annotation].strip():
    annotation -= 1

if annotation < 0 or lines[annotation].strip() != "@JavascriptInterface":
    raise SystemExit("ERROR: Photo method annotation not found. No changes made.")

# The premature class brace is immediately before that annotation, ignoring blanks.
brace = annotation - 1
while brace >= 0 and not lines[brace].strip():
    brace -= 1

if brace < 0 or lines[brace].strip() != "}":
    raise SystemExit("ERROR: Class closing brace not found. No changes made.")

override = create[0] - 1
if lines[override].strip() != "@Override":
    raise SystemExit("ERROR: onCreate annotation not found. No changes made.")

backup = path.with_name("MainActivity.java.backup-before-bridge-boundary-fix")
shutil.copy2(path, backup)

# Remove the premature class brace.
del lines[brace]

# Insert the class brace immediately before onCreate's @Override.
create_index = next(
    i for i, s in enumerate(lines)
    if "protected void onCreate(Bundle savedInstanceState)" in s
)
lines.insert(create_index - 1, "    }")
lines.insert(create_index, "")

path.write_text("\n".join(lines) + "\n", encoding="utf-8")

print("SUCCESS: Both wallpaper methods are now inside MedicBridge.")
print("SUCCESS: MedicBridge closes immediately before onCreate.")
print("Backup created:", backup)