
from pathlib import Path

path = Path(r"E:\MEDIC-LAUNCH\src\components\HomeLauncherView.tsx")
source = path.read_text(encoding="utf-8")

def replace_once(old, new, label):
    global source
    count = source.count(old)
    if count != 1:
        raise RuntimeError(
            f"{label}: expected exactly 1 match, found {count}. "
            "No file changes have been saved."
        )
    source = source.replace(old, new, 1)
    print("OK:", label)

# 1. Import the Emergency page.
replace_once(
    "import { ClinicalImage } from './ClinicalImage';",
    "import { ClinicalImage } from './ClinicalImage';\n"
    "import { EmergencyPage } from '../features/emergency';",
    "EmergencyPage import"
)

# 2. Add Emergency screen state.
replace_once(
    "  const [dashboardOpen, setDashboardOpen] = useState(false);\n",
    "  const [dashboardOpen, setDashboardOpen] = useState(false);\n"
    "  const [emergencyOpen, setEmergencyOpen] = useState(false);\n",
    "Emergency screen state"
)

# 3. Extend Android Back handling. Escape only; never Backspace.
replace_once(
    """      } else if (drawerOpen) {
        setDrawerOpen(false);
      } else if (dashboardOpen || widgetsOpen) {
        setDashboardOpen(false);
        setWidgetsOpen(false);
      }
""",
    """      } else if (drawerOpen) {
        setDrawerOpen(false);
      } else if (emergencyOpen) {
        setEmergencyOpen(false);
      } else if (dashboardOpen || widgetsOpen) {
        setDashboardOpen(false);
        setWidgetsOpen(false);
      }
""",
    "Emergency Android Back handling"
)

replace_once(
    "  }, [openFolder, drawerOpen, dashboardOpen, widgetsOpen]);",
    "  }, [openFolder, drawerOpen, dashboardOpen, widgetsOpen, emergencyOpen]);",
    "Back handler dependencies"
)

# 4. Add the approved swipe navigation.
replace_once(
    """        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          if (dashboardOpen && deltaX < -55) { setDashboardOpen(false); }
          else if (widgetsOpen && deltaX > 55) { setWidgetsOpen(false); }
          else if (!dashboardOpen && !widgetsOpen && deltaX > 55) { setWidgetsOpen(false); setDashboardOpen(true); }
          else if (!dashboardOpen && !widgetsOpen && deltaX < -55) { setDashboardOpen(false); setWidgetsOpen(true); }
        } else {
          if (!dashboardOpen && !widgetsOpen && deltaY < -55) { setDashboardOpen(false); setWidgetsOpen(false); setDrawerOpen(true); }
          else if ((dashboardOpen || widgetsOpen) && deltaY > 55) { setDashboardOpen(false); setWidgetsOpen(false); }
        }
""",
    """        if (Math.abs(deltaX) > Math.abs(deltaY)) {
          if (emergencyOpen && deltaX > 55) {
            setEmergencyOpen(false);
            setWidgetsOpen(true);
          } else if (widgetsOpen && deltaX < -55) {
            setWidgetsOpen(false);
            setEmergencyOpen(true);
          } else if (widgetsOpen && deltaX > 55) {
            setWidgetsOpen(false);
          } else if (dashboardOpen && deltaX < -55) {
            setDashboardOpen(false);
          } else if (!dashboardOpen && !widgetsOpen && !emergencyOpen && deltaX > 55) {
            setWidgetsOpen(false);
            setDashboardOpen(true);
          } else if (!dashboardOpen && !widgetsOpen && !emergencyOpen && deltaX < -55) {
            setDashboardOpen(false);
            setWidgetsOpen(true);
          }
        } else {
          if (!dashboardOpen && !widgetsOpen && !emergencyOpen && deltaY < -55) {
            setDashboardOpen(false);
            setWidgetsOpen(false);
            setDrawerOpen(true);
          } else if (emergencyOpen && deltaY > 55) {
            setEmergencyOpen(false);
            setWidgetsOpen(true);
          } else if ((dashboardOpen || widgetsOpen) && deltaY > 55) {
            setDashboardOpen(false);
            setWidgetsOpen(false);
          }
        }
""",
    "Emergency swipe navigation"
)

# 5. Hide Home icons while Emergency is open.
replace_once(
    "!drawerOpen && !widgetsOpen && !dashboardOpen ? (",
    "!drawerOpen && !widgetsOpen && !dashboardOpen && !emergencyOpen ? (",
    "Home screen visibility"
)

# 6. Insert the Emergency screen before the App Drawer.
replace_once(
    "      {/* App Drawer Modal / Sheet */}",
    """      {emergencyOpen && isAndroidLauncher && (
        <div className="fixed inset-0 z-40 h-[100dvh] overflow-y-auto bg-black/25 backdrop-blur-xl">
          <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
            <header className="flex items-center justify-between gap-3 border-b border-white/20 pb-4">
              <div>
                <p className="text-xs font-semibold tracking-widest text-red-200 uppercase">
                  Medic Launch
                </p>
                <p className="text-sm text-white/75 mt-1">
                  Swipe right to return to Widgets
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmergencyOpen(false);
                    setWidgetsOpen(true);
                  }}
                  className="px-3 py-2 rounded-xl bg-white/15 border border-white/20 text-white text-sm font-semibold"
                >
                  Widgets
                </button>
                <button
                  type="button"
                  onClick={() => setEmergencyOpen(false)}
                  className="px-3 py-2 rounded-xl border border-white/25 text-white text-sm font-semibold"
                >
                  Home
                </button>
              </div>
            </header>
            <EmergencyPage />
          </div>
        </div>
      )}

      {/* App Drawer Modal / Sheet */}""",
    "Emergency screen rendering"
)

# Save only after every assertion has passed.
path.write_text(source, encoding="utf-8")
print()
print("SUCCESS: Emergency screen integrated into HomeLauncherView.tsx")
print("Existing App.tsx, NavTab, wallpaper bridge and other files were not changed.")
