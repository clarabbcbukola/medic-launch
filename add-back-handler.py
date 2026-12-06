from pathlib import Path

p = Path(r"E:\MEDIC-LAUNCH\src\components\HomeLauncherView.tsx")
s = p.read_text(encoding="utf-8")

old = "  }, [drawerOpen]);"

new = """  }, [drawerOpen]);

  useEffect(() => {
    const handleLauncherBack = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' && event.key !== 'Backspace') return;

      event.preventDefault();
      event.stopPropagation();

      if (openFolder) {
        setOpenFolder(null);
      } else if (drawerOpen) {
        setDrawerOpen(false);
      } else if (dashboardOpen || widgetsOpen) {
        setDashboardOpen(false);
        setWidgetsOpen(false);
      }
    };

    window.addEventListener('keydown', handleLauncherBack);
    return () => window.removeEventListener('keydown', handleLauncherBack);
  }, [openFolder, drawerOpen, dashboardOpen, widgetsOpen]);"""

if s.count(old) != 1:
    raise SystemExit("STOP: Expected insertion point not found exactly once. No changes made.")

p.write_text(s.replace(old, new, 1), encoding="utf-8")
print("SUCCESS: Back-button keyboard handler inserted.")