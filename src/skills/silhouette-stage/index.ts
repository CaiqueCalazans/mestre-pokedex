export interface PreloadResult {
  url: string;
  loaded: boolean;
}

export function preloadImageStrictly(url: string): Promise<PreloadResult> {
  return new Promise((resolve, reject) => {
    const preloader = new Image();
    preloader.crossOrigin = 'anonymous';
    preloader.onload = () => resolve({ url, loaded: true });
    preloader.onerror = () => reject(new Error(`Imagem indisponível: ${url}`));
    preloader.src = url;
  });
}

export function formatDexNumber(id: number): string {
  return `#${String(id).padStart(4, '0')}`;
}
