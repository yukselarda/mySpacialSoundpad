/**
 * VB-Cable Kurulum Modülü
 *
 * Sanal mikrofon (VB-Cable) indirir veya paket içinden alır, kurar.
 * Discord/OBS ses almak için gerekli.
 */

const { exec, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const https = require('https');
const { app } = require('electron');

const VBCABLE_URL = 'https://download.vb-audio.com/Download_CABLE/VBCABLE_Driver_Pack45.zip';

/** Paketlenmiş zip yolu (electron-builder extraResources) */
function getBundledZipPath() {
  const base = app.isPackaged ? process.resourcesPath : path.join(__dirname, '..');
  const candidates = [
    path.join(base, 'vbcable', 'VBCABLE_Driver_Pack45.zip'),
    path.join(base, 'resources', 'vbcable', 'VBCABLE_Driver_Pack45.zip'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

/** İndir ve dosyaya yaz */
function downloadFile(url) {
  return new Promise((resolve, reject) => {
    const destDir = app.getPath('userData');
    const zipPath = path.join(destDir, 'VBCABLE_Driver_Pack45.zip');

    const file = fs.createWriteStream(zipPath);
    https.get(url, { redirect: true }, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        file.close();
        fs.unlinkSync(zipPath);
        return downloadFile(res.headers.location).then(resolve).catch(reject);
      }
      res.pipe(file);
      file.on('finish', () => {
        file.close();
        resolve(zipPath);
      });
    }).on('error', (err) => {
      fs.unlink(zipPath, () => {});
      reject(err);
    });
  });
}

/** Zip dosyasını PowerShell ile aç (Windows) */
function extractZip(zipPath) {
  return new Promise((resolve, reject) => {
    const destDir = path.dirname(zipPath);
    const ps = `Expand-Archive -LiteralPath '${zipPath.replace(/'/g, "''")}' -DestinationPath '${destDir.replace(/'/g, "''")}' -Force`;
    exec(`powershell -NoProfile -Command "& { ${ps} }"`, (err) => {
      if (err) reject(err);
      else resolve(destDir);
    });
  });
}

/** Setup exe'yi bul (zip içinde x64 veya x86) */
function findSetupExe(extractedDir) {
  const candidates = [
    path.join(extractedDir, 'VBCABLE_Driver_Pack45', 'VBCABLE_Setup_x64.exe'),
    path.join(extractedDir, 'VBCABLE_Driver_Pack45', 'VBCABLE_Setup_x86.exe'),
    path.join(extractedDir, 'VBCABLE_Driver_Pack43', 'VBCABLE_Setup_x64.exe'),
    path.join(extractedDir, 'VBCABLE_Driver_Pack43', 'VBCABLE_Setup_x86.exe'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  const walk = (dir) => {
    const files = fs.readdirSync(dir, { withFileTypes: true });
    for (const f of files) {
      const full = path.join(dir, f.name);
      if (f.isFile() && f.name.toLowerCase().includes('vbcable_setup')) return full;
      if (f.isDirectory()) {
        const found = walk(full);
        if (found) return found;
      }
    }
    return null;
  };
  return walk(extractedDir);
}

/** Kurulumu Yönetici olarak çalıştır (-Verb RunAs = UAC) */
function runSetup(exePath) {
  return new Promise((resolve, reject) => {
    const escapedPath = exePath.replace(/'/g, "''");
    const ps = `Start-Process -FilePath '${escapedPath}' -ArgumentList '-i','-h' -Verb RunAs -Wait -PassThru | Select-Object -ExpandProperty ExitCode`;
    exec(`powershell -NoProfile -Command "& { ${ps} }"`, (err, stdout, stderr) => {
      const code = stdout ? parseInt(stdout.trim(), 10) : (err ? 1 : 0);
      if (code === 0 || code === 1 || isNaN(code)) resolve();
      else reject(new Error(`Kurulum kodu: ${code}`));
    });
  });
}

/**
 * VB-Cable kurulumu - indir, aç, kur
 * Windows UAC sürücü onayı gerekebilir
 */
async function installVBCable() {
  const destDir = app.getPath('userData');
  let zipPath = path.join(destDir, 'VBCABLE_Driver_Pack45.zip');

  if (process.platform !== 'win32') {
    throw new Error('VB-Cable sadece Windows\'ta desteklenir.');
  }

  const bundledZip = getBundledZipPath();
  if (bundledZip) {
    zipPath = path.join(destDir, 'VBCABLE_Driver_Pack45.zip');
    fs.copyFileSync(bundledZip, zipPath);
  } else if (!fs.existsSync(zipPath)) {
    await downloadFile(VBCABLE_URL);
  }

  await extractZip(zipPath);
  const setupExe = findSetupExe(destDir);
  if (!setupExe) throw new Error('Kurulum dosyası bulunamadı.');

  await runSetup(setupExe);
  return true;
}

module.exports = { installVBCable };
