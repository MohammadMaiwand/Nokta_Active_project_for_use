export function isAppOffline() {
  return typeof navigator !== 'undefined' && !navigator.onLine;
}

export function offlineActionMessage(fallback = 'This action requires an internet connection.') {
  return fallback;
}
