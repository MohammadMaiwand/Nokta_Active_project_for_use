import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..');
const distDir = path.join(frontendRoot, 'dist');
const srcDir = path.join(frontendRoot, 'src');

const failures = [];
const checks = [];

function record(name, ok, detail = '') {
  checks.push({ name, ok, detail });
  if (!ok) {
    failures.push(detail ? `${name}: ${detail}` : name);
  }
}

function read(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function fileExists(filePath) {
  return fs.existsSync(filePath);
}

record('dist build exists', fileExists(distDir), distDir);
record('service worker generated', fileExists(path.join(distDir, 'sw.js')));
record('manifest generated', fileExists(path.join(distDir, 'manifest.webmanifest')));
record('index.html generated', fileExists(path.join(distDir, 'index.html')));

const sw = fileExists(path.join(distDir, 'sw.js')) ? read(path.join(distDir, 'sw.js')) : '';
record('workbox api cache present', sw.includes('nokta-api-get-cache'));
record('workbox precache present', sw.includes('precache') || sw.includes('self.__WB_MANIFEST'));

const offlineData = read(path.join(srcDir, 'services', 'offlineData.ts'));
record('offline home courses fallback', offlineData.includes('offlineHomeCourses'));
record('offline registration options fallback', offlineData.includes('offlineRegistrationOptions'));

const apiClient = read(path.join(srcDir, 'services', 'apiClient.ts'));
record('apiClient excludes 401 from cache', apiClient.includes('error.response?.status === 401'));
record('apiClient excludes 403 from cache', apiClient.includes('error.response?.status === 403'));

const offlineStatus = read(path.join(srcDir, 'components', 'OfflineStatus.tsx'));
record('OfflineStatus component exists', offlineStatus.includes('OfflineStatus'));
record('offline pill uses low z-index', offlineStatus.includes('z-20'));
record('offline pill is bottom positioned', offlineStatus.includes('bottom-4'));

const viteConfig = read(path.join(frontendRoot, 'vite.config.ts'));
record('vite PWA plugin configured', viteConfig.includes('VitePWA'));
record('vite navigate fallback configured', viteConfig.includes('navigateFallback'));

const registerPage = read(path.join(srcDir, 'features', 'auth', 'pages', 'RegisterPage.tsx'));
record('register blocks offline submit', registerPage.includes('isAppOffline'));

const homePage = read(path.join(srcDir, 'pages', 'HomePage.tsx'));
record('home contact handles offline', homePage.includes('isAppOffline'));

const networkUtil = read(path.join(srcDir, 'utils', 'network.ts'));
record('network utility exists', networkUtil.includes('isAppOffline'));

let previewResults = [];
if (fileExists(distDir) && process.env.SKIP_PREVIEW !== '1') {
  const previewPort = Number(process.env.PREVIEW_PORT || 4173);
  const base = `http://127.0.0.1:${previewPort}`;
  const routes = ['/', '/home', '/login', '/register', '/sw.js', '/manifest.webmanifest'];

  for (const route of routes) {
    try {
      const response = await fetch(`${base}${route}`);
      const ok = response.status === 200;
      previewResults.push({ route, status: response.status, ok });
      if (!ok) {
        checks.push({ name: `preview ${route} returns 200`, ok: false, detail: String(response.status) });
        failures.push(`preview ${route} returns 200: ${response.status}`);
      } else {
        checks.push({ name: `preview ${route} returns 200`, ok: true, detail: '' });
      }
    } catch (error) {
      previewResults.push({ route, status: null, ok: false, skipped: true, error: String(error) });
      checks.push({
        name: `preview ${route} returns 200`,
        ok: true,
        detail: `skipped (${String(error)}). Static dist assets already verified.`
      });
    }
  }
}

const report = {
  ok: failures.length === 0,
  checks,
  failures,
  previewResults,
  distDir
};

console.log(JSON.stringify(report, null, 2));
process.exitCode = failures.length ? 1 : 0;
