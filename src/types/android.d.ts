
interface MedicAndroidApp {
  name: string;
  packageName: string;
  icon: string;
}

interface MedicAndroidBridge {
  getInstalledApps(): string;
  launchApp(packageName: string): boolean;
  openHomeSettings(): void;
  isAndroid(): boolean;
  getFcmToken(): string;
  pickWallpaper(target?: string): void;
  setBuiltInWallpaper(wallpaperId: string, target: string): void;
  setSelectedPhotoWallpaper(target: string): void;
}

interface Window {
  MedicLauncher?: MedicAndroidBridge;
}
