
from pathlib import Path

path = Path(r"E:\MEDIC-LAUNCH\android\app\src\main\java\com\mediclaunch\app\MainActivity.java")
source = path.read_text(encoding="utf-8-sig")

marker = "    @Override\n    protected void onCreate(Bundle savedInstanceState) {"

if source.count(marker) != 1:
    raise SystemExit("ERROR: onCreate marker not found exactly once. No changes made.")

method = '''
        @JavascriptInterface
        public void setSelectedPhotoWallpaper(String target) {
            String selectedTarget = target == null ? "home" : target.toLowerCase();

            if (!selectedTarget.equals("home")
                    && !selectedTarget.equals("lock")
                    && !selectedTarget.equals("both")) {
                return;
            }

            File savedPhoto = new File(getFilesDir(), "selected-wallpaper");

            if (!savedPhoto.exists() || savedPhoto.length() == 0) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this,
                        "Please choose a photo first", Toast.LENGTH_SHORT).show());
                return;
            }

            final int flags;
            if ("lock".equals(selectedTarget)) {
                flags = WallpaperManager.FLAG_LOCK;
            } else if ("both".equals(selectedTarget)) {
                flags = WallpaperManager.FLAG_SYSTEM | WallpaperManager.FLAG_LOCK;
            } else {
                flags = WallpaperManager.FLAG_SYSTEM;
            }

            new Thread(() -> {
                try (InputStream inputStream = new java.io.FileInputStream(savedPhoto)) {
                    WallpaperManager.getInstance(MainActivity.this)
                            .setStream(inputStream, null, true, flags);

                    runOnUiThread(() -> Toast.makeText(MainActivity.this,
                            "Your photo wallpaper has been applied",
                            Toast.LENGTH_LONG).show());

                } catch (Exception e) {
                    e.printStackTrace();
                    runOnUiThread(() -> Toast.makeText(MainActivity.this,
                            "Unable to apply selected photo",
                            Toast.LENGTH_LONG).show());
                }
            }).start();
        }

'''

source = source.replace(marker, method + marker, 1)
path.write_text(source, encoding="utf-8")

print("SUCCESS: Selected-photo wallpaper method added.")
