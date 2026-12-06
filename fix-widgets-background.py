from pathlib import Path

p = Path(r"E:\MEDIC-LAUNCH\src\components\HomeLauncherView.tsx")
s = p.read_text(encoding="utf-8")

changes = {
    'className="fixed inset-0 z-40 h-[100dvh] overflow-y-auto bg-[var(--ml-bg)] text-[var(--ml-text)]"':
    'className={`fixed inset-0 z-40 h-[100dvh] overflow-y-auto ${isAndroidLauncher ? "bg-black/25 backdrop-blur-xl text-white" : "bg-[var(--ml-bg)] text-[var(--ml-text)]"}`}',

    'className="rounded-3xl p-6 bg-[var(--ml-surface)] border border-[var(--ml-border)] shadow-sm"':
    'className={`rounded-3xl p-6 border shadow-sm ${isAndroidLauncher ? "bg-black/30 backdrop-blur-xl border-white/20 text-white" : "bg-[var(--ml-surface)] border-[var(--ml-border)]"}`}',

    'className="rounded-3xl p-6 bg-[var(--ml-surface)] border border-[var(--ml-border)] shadow-sm space-y-4"':
    'className={`rounded-3xl p-6 border shadow-sm space-y-4 ${isAndroidLauncher ? "bg-black/30 backdrop-blur-xl border-white/20 text-white" : "bg-[var(--ml-surface)] border-[var(--ml-border)]"}`}',

    'className="min-w-0 flex-1 rounded-xl px-4 py-3 bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm"':
    'className={`min-w-0 flex-1 rounded-xl px-4 py-3 border text-sm ${isAndroidLauncher ? "bg-black/35 border-white/20 text-white placeholder:text-white/50" : "bg-[var(--ml-bg)] border-[var(--ml-border)]"}`}',

    'className="p-4 rounded-xl bg-[var(--ml-bg)] border border-[var(--ml-border)] text-sm font-semibold text-left"':
    'className={`p-4 rounded-xl border text-sm font-semibold text-left ${isAndroidLauncher ? "bg-black/30 border-white/20 text-white backdrop-blur-lg" : "bg-[var(--ml-bg)] border-[var(--ml-border)]"}`}',
}

for old, new in changes.items():
    count = s.count(old)
    if count == 0:
        raise SystemExit(f"STOP: Could not find expected text: {old}")
    s = s.replace(old, new)

p.write_text(s, encoding="utf-8")
print("SUCCESS: Widgets background and panels updated.")