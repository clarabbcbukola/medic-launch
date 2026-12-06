
from pathlib import Path
import shutil

base = Path(r"E:\MEDIC-LAUNCH\src")
home = base / "components" / "HomeLauncherView.tsx"
app = base / "App.tsx"

h = home.read_text(encoding="utf-8-sig")
a = app.read_text(encoding="utf-8-sig")

# Exact insertion points
home_prop = "  onOpenEmergencyModal: () => void;\n}"
home_destructure = "  onOpenEmergencyModal,\n}) => {"
emergency_render = "<EmergencyPage />"

app_state = "  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);"
home_render_prop = "            onOpenEmergencyModal={() => setEmergencyModalOpen(true)}\n"
directory_render = "        {activeTab === 'healthcare-directory' && <HealthcareDirectoryPage />}"
 
checks = [
    (h, home_prop, "HomeLauncherView props"),
    (h, home_destructure, "HomeLauncherView destructuring"),
    (h, emergency_render, "EmergencyPage rendering"),
    (a, app_state, "App state"),
    (a, home_render_prop, "HomeLauncherView App props"),
    (a, directory_render, "Directory rendering"),
]

for content, anchor, label in checks:
    if content.count(anchor) != 1:
        raise SystemExit(
            f"STOP: Expected exactly one insertion point for {label}; "
            f"found {content.count(anchor)}. No files changed."
        )

# Add callback support to HomeLauncherView
h2 = h.replace(
    home_prop,
    "  onOpenEmergencyModal: () => void;\n"
    "  onOpenNearbyHospitals: () => void;\n}",
    1
)

h2 = h2.replace(
    home_destructure,
    "  onOpenEmergencyModal,\n"
    "  onOpenNearbyHospitals,\n}) => {",
    1
)

h2 = h2.replace(
    emergency_render,
    "<EmergencyPage onOpenNearbyHospitals={onOpenNearbyHospitals} />",
    1
)

# Add directory filter state and navigation callback in App
a2 = a.replace(
    app_state,
    app_state + "\n"
    "  const [directoryInitialCategory, setDirectoryInitialCategory] = "
    "useState<'All' | 'Public and Private Hospitals'>('All');\n"
    "  const [directoryFilterEmergency24h, setDirectoryFilterEmergency24h] = "
    "useState(false);",
    1
)

a2 = a2.replace(
    home_render_prop,
    home_render_prop
    + "            onOpenNearbyHospitals={() => {\n"
    + "              setDirectoryInitialCategory('Public and Private Hospitals');\n"
    + "              setDirectoryFilterEmergency24h(true);\n"
    + "              setActiveTab('healthcare-directory');\n"
    + "            }}\n",
    1
)

a2 = a2.replace(
    directory_render,
    "        {activeTab === 'healthcare-directory' && (\n"
    "          <HealthcareDirectoryPage\n"
    "            initialCategory={directoryInitialCategory}\n"
    "            filterEmergency24h={directoryFilterEmergency24h}\n"
    "          />\n"
    "        )}",
    1
)

if h2 == h or a2 == a:
    raise SystemExit("STOP: Expected changes were not made. No files written.")

# Back up both files before writing
for p in (home, app):
    backup = p.with_name(p.name + ".before-nearby-hospitals.bak")
    shutil.copy2(p, backup)

home.write_text(h2, encoding="utf-8")
app.write_text(a2, encoding="utf-8")

print("SUCCESS: Nearby Hospitals callback connected.")
print("Emergency now opens Healthcare Directory.")
print("Initial category: Public and Private Hospitals.")
print("24-hour emergency filter: ENABLED.")
print("GPS permission is not requested automatically.")
print("Backups created for both modified files.")
