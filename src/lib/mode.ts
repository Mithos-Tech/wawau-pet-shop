export type AppMode = 'local' | 'system';

export function getAppMode(): AppMode {
  const mode: AppMode = import.meta.env.VITE_MODE === 'system' ? 'system' : 'local';
  return mode;
}
