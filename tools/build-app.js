// Builds the desktop app and its installer in the project root.  Run:  node tools/build-app.js
//   AP Micro Graphbook.exe         the app window (runs straight from this folder)
//   AP Micro Graphbook Setup.exe   one-file installer that carries everything the app needs
// Uses the C# compiler that ships with Windows and Microsoft's WebView2 SDK (fetched once from nuget.org into bin/).
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), bin = path.join(root, 'bin'), shell = path.join(__dirname, 'shell');
const SDK = '1.0.4258.31', APP = 'AP Micro Graphbook.exe';
const need = ['Microsoft.Web.WebView2.Core.dll', 'Microsoft.Web.WebView2.WinForms.dll', 'WebView2Loader.dll'];
const csc = ['Framework64', 'Framework'].map(f => `C:/Windows/Microsoft.NET/${f}/v4.0.30319/csc.exe`).find(p => fs.existsSync(p));
const walk = dir => fs.readdirSync(path.join(root, dir)).flatMap(f => (fs.statSync(path.join(root, dir, f)).isDirectory() ? walk(dir + '/' + f) : [dir + '/' + f]));

(async () => {
  if (!csc) throw new Error('The .NET Framework C# compiler (csc.exe) was not found.');
  if (!need.every(f => fs.existsSync(path.join(bin, f)))) {
    console.log('Fetching WebView2 SDK', SDK);
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wv2-')), zip = path.join(tmp, 'sdk.zip');
    const res = await fetch(`https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/${SDK}/microsoft.web.webview2.${SDK}.nupkg`);
    if (!res.ok) throw new Error('Download failed: ' + res.status);
    fs.writeFileSync(zip, Buffer.from(await res.arrayBuffer()));
    execFileSync('powershell', ['-NoProfile', '-Command', `Expand-Archive -LiteralPath '${zip}' -DestinationPath '${path.join(tmp, 'x')}' -Force`], { stdio: 'inherit' });
    fs.mkdirSync(bin, { recursive: true });
    const from = { 'Microsoft.Web.WebView2.Core.dll': 'lib/net462', 'Microsoft.Web.WebView2.WinForms.dll': 'lib/net462', 'WebView2Loader.dll': 'runtimes/win-x64/native' };
    for (const f of need) fs.copyFileSync(path.join(tmp, 'x', from[f], f), path.join(bin, f));
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  execFileSync(process.execPath, [path.join(__dirname, 'make-icon.js')], { stdio: 'inherit' });
  const icon = path.join(root, 'assets', 'icon.ico'), common = ['/nologo', '/codepage:65001', '/target:winexe', '/platform:x64', '/optimize+', `/win32icon:${icon}`, '/r:System.Windows.Forms.dll', '/r:System.Drawing.dll'];

  const app = path.join(root, APP);
  execFileSync(csc, [...common, `/out:${app}`, `/win32manifest:${path.join(shell, 'app.manifest')}`,
    `/r:${path.join(bin, need[0])}`, `/r:${path.join(bin, need[1])}`, path.join(shell, 'host.cs')], { stdio: 'inherit' });
  console.log('Built', APP, (fs.statSync(app).size / 1024).toFixed(0) + ' KB');

  // Everything the installed app needs, embedded in the installer under payload/<relative path>.
  const files = [APP, 'index.html', ...walk('css'), ...walk('js'), ...walk('assets'), ...need.map(f => 'bin/' + f)];
  const setup = path.join(root, 'AP Micro Graphbook Setup.exe');
  execFileSync(csc, [...common, `/out:${setup}`, `/win32manifest:${path.join(shell, 'setup.manifest')}`,
    ...files.map(f => `/resource:${path.join(root, f)},payload/${f}`), path.join(shell, 'setup.cs')], { stdio: 'inherit' });
  console.log('Built AP Micro Graphbook Setup.exe', (fs.statSync(setup).size / 1024).toFixed(0) + ' KB,', files.length, 'files inside');
})().catch(e => { console.error(e.message); process.exit(1); });
