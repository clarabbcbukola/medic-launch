from pathlib import Path

p = Path(r"E:\MEDIC-LAUNCH\src\components\HomeLauncherView.tsx")
s = p.read_text(encoding="utf-8")

changes = [
    (
        'className="fixed inset-0 z-50 bg-[var(--ml-bg)] flex items-stretch justify-stretch"',
        'className={`fixed inset-0 z-50 flex items-stretch justify-stretch ${isAndroidLauncher ? "bg-black/25 backdrop-blur-xl" : "bg-[var(--ml-bg)]"}`}'
    ),
    (
        'className="w-full h-[100dvh] max-h-[100dvh] flex flex-col rounded-none bg-[var(--ml-bg)] border-0 shadow-none overflow-hidden"',
        'className={`w-full h-[100dvh] max-h-[100dvh] flex flex-col rounded-none border-0 shadow-none overflow-hidden ${isAndroidLauncher ? "bg-transparent text-white" : "bg-[var(--ml-bg)]"}`}'
    ),
    (
        'className="p-5 border-b border-[var(--ml-border)] space-y-4"',
        'className={`p-5 border-b space-y-4 ${isAndroidLauncher ? "border-white/20" : "border-[var(--ml-border)]"}`}'
    ),
    (
        'className="text-base font-semibold text-[var(--ml-text)]"',
        'className={`text-base font-semibold ${isAndroidLauncher ? "text-white" : "text-[var(--ml-text)]"}`}'
    ),
    (
        'className="text-xs text-[var(--ml-text-muted)]"',
        'className={`text-xs ${isAndroidLauncher ? "text-white/60" : "text-[var(--ml-text-muted)]"}`}'
    ),
    (
        'className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)]"',
        'className={`w-10 h-10 rounded-xl flex items-center justify-center ${isAndroidLauncher ? "hover:bg-white/15 text-white/80" : "hover:bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)]"}`}'
    ),
    (
        'className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)]"',
        'className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${isAndroidLauncher ? "bg-black/35 border-white/20" : "bg-[var(--ml-bg)] border-[var(--ml-border)]"}`}'
    ),
    (
        '<Search className="w-4 h-4 text-[var(--ml-text-muted)]" />',
        '<Search className={`w-4 h-4 ${isAndroidLauncher ? "text-white/60" : "text-[var(--ml-text-muted)]"}`} />'
    ),
    (
        'className="flex-1 bg-transparent text-sm text-[var(--ml-text)] placeholder:text-[var(--ml-text-muted)] focus:outline-none"',
        'className={`flex-1 bg-transparent text-sm focus:outline-none ${isAndroidLauncher ? "text-white placeholder:text-white/50" : "text-[var(--ml-text)] placeholder:text-[var(--ml-text-muted)]"}`}'
    ),
    (
        "'bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)] hover:text-[var(--ml-text)]'",
        "'${isAndroidLauncher ? \"bg-white/10 text-white/80 hover:bg-white/20\" : \"bg-[var(--ml-surface-muted)] text-[var(--ml-text-muted)] hover:text-[var(--ml-text)]\"}'"
    ),
    (
        'className="text-xs font-medium text-[var(--ml-text)] text-center"',
        'className={`text-xs font-medium text-center ${isAndroidLauncher ? "text-white" : "text-[var(--ml-text)]"}`}'
    ),
]

missing = [old for old, new in changes if old not in s]

if missing:
    print("STOP: Some original sections were not found. No changes made.")
    for item in missing:
        print("Missing:", item)
else:
    backup = p.with_name(p.name + ".drawer-glass-backup")
    backup.write_text(s, encoding="utf-8")
    for old, new in changes:
        s = s.replace(old, new)
    p.write_text(s, encoding="utf-8")
    print("SUCCESS: App Drawer glass styling applied.")
    print("Backup:", backup)