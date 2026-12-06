
from pathlib import Path

path = Path(r"E:\MEDIC-LAUNCH\android\app\src\main\java\com\mediclaunch\app\MainActivity.java")
source = path.read_text(encoding="utf-8-sig")

start_marker = "    @Override\n    protected void onActivityResult("
end_marker = "   @Override\npublic void onBackPressed()"

start = source.find(start_marker)
end = source.find(end_marker, start + 1)

if start < 0 or end < 0:
    raise SystemExit("ERROR: Could not locate both method boundaries. No changes made.")

replacement = '''    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode != REQUEST_PICK_WALLPAPER) {
            return;
        }

        if (resultCode != RESULT_OK || data == null || data.getData() == null) {
            return;
        }

        Uri selectedUri = data.getData();
        File savedPhoto = new File(getFilesDir(), "selected-wallpaper");

        try (InputStream inputStream = getContentResolver().openInputStream(selectedUri);
             FileOutputStream outputStream = new FileOutputStream(savedPhoto)) {

            if (inputStream == null) {
                throw new IllegalStateException("Unable to open selected image");
            }

            byte[] buffer = new byte[8192];
            int count;

            while ((count = inputStream.read(buffer)) != -1) {
                outputStream.write(buffer, 0, count);
            }

            outputStream.flush();

            BitmapFactory.Options options = new BitmapFactory.Options();
            options.inSampleSize = 4;

            Bitmap previewBitmap = BitmapFactory.decodeFile(
                    savedPhoto.getAbsolutePath(), options);

            if (previewBitmap == null) {
                throw new IllegalStateException("Selected file is not a supported image");
            }

            ByteArrayOutputStream previewOutput = new ByteArrayOutputStream();
            previewBitmap.compress(Bitmap.CompressFormat.JPEG, 78, previewOutput);
            previewBitmap.recycle();

            String previewBase64 = Base64.encodeToString(
                    previewOutput.toByteArray(), Base64.NO_WRAP);

            String javascript =
                    "window.dispatchEvent(new CustomEvent('medic-wallpaper-photo-selected'," +
                    "{detail:{preview:'data:image/jpeg;base64," + previewBase64 + "'}}));";

            if (webView != null) {
                webView.evaluateJavascript(javascript, null);
            }

            Toast.makeText(this, "Photo ready to preview", Toast.LENGTH_SHORT).show();

        } catch (Exception e) {
            e.printStackTrace();
            Toast.makeText(this, "Unable to load selected photo", Toast.LENGTH_LONG).show();
        }
    }

'''

updated = source[:start] + replacement + source[end:]
path.write_text(updated, encoding="utf-8")

print("SUCCESS: Photo selection now saves the image and sends a preview.")
print("The phone wallpaper is NOT changed by selecting a photo.")
