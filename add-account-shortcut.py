from pathlib import Path
import shutil

root = Path(r"E:\MEDIC-LAUNCH")
home = root / "src/components/HomeLauncherView.tsx"
app = root / "src/App.tsx"

def replace_once(content, old, new, label):
    count = content.count(old)
    if count != 1:
        raise RuntimeError(f"{label}: expected 1 match, found {count}")
    return content.replace(old, new, 1)

# Read both files before changing either.
h = home.read_text(encoding="utf-8-sig")
a = app.read_text(encoding="utf-8-sig")

# HomeLauncherView: add icon.
h = replace_once(
    h,
    "  Stethoscope,\n",
    "  Stethoscope,\n  UserRound,\n",
    "Add UserRound import"
)

# Add callback to props.
h = replace_once(
    h,
    "  onOpenNearbyHospitals: () => void;\n",
    "  onOpenNearbyHospitals: () => void;\n"
    "  onOpenAccount: () => void;\n",
    "Add account prop"
)

# Add callback to destructuring.
h = replace_once(
    h,
    "  onOpenNearbyHospitals,\n",
    "  onOpenNearbyHospitals,\n  onOpenAccount,\n",
    "Add account callback"
)

# Add Account button immediately before drawer close button.
needle = '''                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}'''

button = '''                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenAccount();
                  }}
                  aria-label="Open account"
                  className={`h-10 px-3 rounded-xl flex items-center gap-2 text-sm font-medium ${
                    isAndroidLauncher
                      ? "bg-white/10 text-white hover:bg-white/20"
                      : "bg-[var(--ml-surface-muted)] text-[var(--ml-text)]"
                  }`}
                >
                  <UserRound className="w-4 h-4" />
                  Account
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}'''

h = replace_once(h, needle, button, "Insert drawer Account button")

# Wire callback from App.tsx.
needle = '''              setActiveTab('healthcare-directory');
            }}
          />'''

replacement = '''              setActiveTab('healthcare-directory');
            }}
            onOpenAccount={() => setAccountOpen(true)}
          />'''

a = replace_once(a, needle, replacement, "Connect Account callback")

# Backups before writing.
shutil.copy2(home, str(home) + ".before-account-shortcut.bak")
shutil.copy2(app, str(app) + ".before-account-shortcut.bak")

home.write_text(h, encoding="utf-8")
app.write_text(a, encoding="utf-8")

print("SUCCESS: Android drawer Account shortcut integrated.")
print("Backups created for both modified files.")