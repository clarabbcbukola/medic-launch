
$p = 'E:\MEDIC-LAUNCH\src\components\HomeLauncherView.tsx'

if (!(Test-Path $p)) {
    throw "HomeLauncherView.tsx was not found."
}

$s = [IO.File]::ReadAllText($p)

if ($s.Contains('const isAndroidLauncher =')) {
    throw "Android home screen code already exists. Stopping to prevent duplicate insertion."
}

if (!$s.Contains('className="space-y-6"')) {
    throw "Could not find the expected home screen root."
}

$backup = $p + '.before-android-home'
Copy-Item $p $backup -Force

$detection = @(
"  const isAndroidLauncher =",
"    typeof window !== 'undefined' &&",
"    Boolean(window.MedicLauncher?.isAndroid());",
""
) -join "`r`n"

$s = $s.Replace("  return (`n    <div", $detection + "  return (`n    <div")

$s = $s.Replace(
'      className="space-y-6"',
'      className={isAndroidLauncher ? "min-h-[100dvh] w-full" : "space-y-6"}'
)

$anchor = '      {/* Top Launcher Controls Bar */}'
$boundary = '      {/* Custom Folder Modal */}'

if (!$s.Contains($anchor) -or !$s.Contains($boundary)) {
    Copy-Item $backup $p -Force
    throw "Could not find the dashboard insertion boundaries. Original file restored."
}

$androidHome = @'
      {isAndroidLauncher ? (
        <div className="min-h-[100dvh] w-full flex flex-col justify-between px-4 pt-10 pb-8 text-white">
          <div className="flex items-center justify-between">
            <div className="text-xs font-semibold tracking-[0.18em] text-white/75">MEDIC LAUNCH</div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setEditMode((v) => !v)} className="rounded-full bg-black/25 border border-white/20 backdrop-blur-xl px-3 py-2 text-xs text-white">
                {editMode ? 'Done' : 'Edit'}
              </button>
              <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Open app browser" className="w-10 h-10 rounded-full bg-white/15 border border-white/25 backdrop-blur-xl flex items-center justify-center">
                <LayoutGrid className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="mt-10 mb-7 text-center">
            <div className="text-7xl sm:text-8xl font-light tracking-tight tabular-nums drop-shadow-lg">
              {formattedTime}
              <span className="text-2xl align-top ml-1 text-white/70">{formattedSeconds}</span>
            </div>
            <div className="mt-2 text-sm font-medium text-white/85 drop-shadow">{formattedDate}</div>
          </div>

          {isWidgetEnabled('widget-search') && (
            <form onSubmit={handleQuickSearchSubmit} className="mb-8 flex items-center gap-3 rounded-full border border-white/25 bg-black/25 backdrop-blur-2xl px-4 py-3 shadow-lg">
              <Search className="w-5 h-5 text-white/80 shrink-0" />
              <input type="text" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search medicines and clinical tools" aria-label="Medi Search" className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/65 outline-none" />
              <button type="submit" className="text-xs font-semibold text-white">Search</button>
            </form>
          )}

          {editMode && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setCreatingFolder((v) => !v)} className="rounded-xl bg-white/15 border border-white/20 px-3 py-2 text-xs">
                <FolderPlus className="inline w-4 h-4 mr-1" /> New folder
              </button>
              <button type="button" onClick={() => onNavigateTab('themes')} className="rounded-xl bg-white/15 border border-white/20 px-3 py-2 text-xs">Customize</button>
            </div>
          )}

          {creatingFolder && editMode && (
            <form onSubmit={handleCreateFolder} className="mb-5 flex gap-2">
              <input value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} placeholder="Folder name" className="min-w-0 flex-1 rounded-xl bg-black/30 border border-white/25 px-3 py-2 text-sm text-white placeholder:text-white/60 outline-none" />
              <button type="submit" className="rounded-xl bg-white/25 px-4 text-sm font-semibold">Create</button>
            </form>
          )}

          <div className={`grid ${gridColsClass} gap-x-2 gap-y-7 flex-1 content-center`}>
            {pageFolders.map((folder) => {
              const folderApps = DEFAULT_APPS.filter((a) => folder.appIds.includes(a.id)).slice(0, 4);
              return (
                <button key={folder.id} type="button" onClick={() => setOpenFolder(folder)} className="flex flex-col items-center gap-2">
                  <div className="w-14 h-14 rounded-2xl border border-white/30 bg-white/20 backdrop-blur-xl p-1.5 grid grid-cols-2 gap-1">
                    {folderApps.map((fa) => <div key={fa.id} className="rounded-md" style={{ backgroundColor: fa.accentColor }} />)}
                  </div>
                  <span className="max-w-full truncate text-xs font-medium text-white drop-shadow">{folder.name}</span>
                </button>
              );
            })}
            {pageApps.map((app) => (
              <button key={app.id} type="button" onClick={() => handleLaunchApp(app)} className="relative flex flex-col items-center gap-2">
                <AppIconTile iconName={app.iconName} accentColor={app.accentColor} shape={settings.iconShape} size={settings.iconSize} pack={settings.iconPack} badgeCount={app.badgeCount} showBadges={settings.showBadges} />
                {editMode && <span className="absolute -top-1 right-2 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center"><EyeOff className="w-3 h-3" /></span>}
                <span className="max-w-full truncate text-xs font-medium text-white drop-shadow">{app.shortLabel}</span>
              </button>
            ))}
          </div>

          <div className="flex justify-center items-center gap-3 my-5">
            <button type="button" onClick={() => setActivePage(0)} aria-label="Home page one" className={`h-2 rounded-full transition-all ${activePage === 0 ? 'w-7 bg-white' : 'w-2 bg-white/45'}`} />
            <button type="button" onClick={() => setActivePage(1)} aria-label="Home page two" className={`h-2 rounded-full transition-all ${activePage === 1 ? 'w-7 bg-white' : 'w-2 bg-white/45'}`} />
          </div>

          <div className="rounded-[28px] border border-white/25 bg-black/25 backdrop-blur-2xl shadow-xl px-2 py-3">
            <div className="grid grid-cols-4 gap-2">
              {dockApps.map((app) => (
                <button key={app.id} type="button" onClick={() => handleLaunchApp(app)} className="flex flex-col items-center gap-1">
                  <AppIconTile iconName={app.iconName} accentColor={app.accentColor} shape={settings.iconShape} size="compact" pack={settings.iconPack} badgeCount={app.badgeCount} showBadges={settings.showBadges} />
                  <span className="max-w-full truncate text-[10px] font-medium text-white drop-shadow">{app.shortLabel}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="text-center text-[10px] text-white/60 mt-4">Swipe left for widgets · Swipe right for apps</div>
        </div>
      ) : (
'@

$s = $s.Replace($anchor, $androidHome + $anchor)
$s = $s.Replace($boundary, "      )}`r`n`r`n" + $boundary)

[IO.File]::WriteAllText($p, $s, [Text.UTF8Encoding]::new($false))

Write-Host "Android home screen inserted successfully."
Write-Host "Backup saved at: $backup"
