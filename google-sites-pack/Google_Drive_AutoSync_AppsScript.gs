/**
 * ============================================================================
 * HOW TO ICT — Google Drive Auto-Sync Backend (Google Apps Script)
 * ============================================================================
 * Purpose:
 *   Connects your Google Drive "WEB DEMO" folder directly to your Google Site!
 *   Whenever you upload ANY new .html or .pdf file into a subfolder of WEB DEMO
 *   on Google Drive, students visiting your "How to ICT" Google Site will
 *   automatically see and launch the new interactive HTML lesson!
 *
 * One-Time 60-Second Setup:
 *   1. Open https://script.google.com (signed into hkmacode26@gmail.com)
 *   2. Click "New project", delete the default code, and paste this entire file.
 *   3. Click "Deploy" (top right) -> "New deployment"
 *   4. Select type (gear icon) -> "Web app"
 *      - Description: How to ICT Auto-Sync
 *      - Execute as: Me (hkmacode26@gmail.com)
 *      - Who has access: Anyone
 *   5. Click "Deploy", authorize Google Drive read access, and copy the Web App URL
 *      (looks like: https://script.google.com/macros/s/AKfycb.../exec).
 *   6. Paste that URL into GOOGLE_APPS_SCRIPT_URL at the top of your Google Sites
 *      HTML (or click "+ Upload / Drive Sync" inside the website and paste it).
 * ============================================================================
 */

const WEB_DEMO_FOLDER_ID = '1bJO6FLNl62MOw76XwJxq2ERhLge1Hafq';
const CACHE_SECONDS = 45;

function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const action = params.action || 'list';

  try {
    if (action === 'file' && params.id) {
      return jsonResponse(getHtmlFilePayload_(params.id));
    }
    return jsonResponse(listAllStudyFiles_(params.nocache === '1'));
  } catch (err) {
    return jsonResponse({
      error: true,
      message: String(err && err.message ? err.message : err)
    });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function listAllStudyFiles_(skipCache) {
  const cache = CacheService.getScriptCache();
  const cacheKey = 'howtoict_list_v1_' + WEB_DEMO_FOLDER_ID;
  if (!skipCache) {
    const hit = cache.get(cacheKey);
    if (hit) return JSON.parse(hit);
  }

  const root = DriveApp.getFolderById(WEB_DEMO_FOLDER_ID);
  const filesOut = [];

  // Scan files directly in root
  collectFilesInFolder_(root, 'WEB DEMO', filesOut);

  // Scan all curriculum / topic subfolders
  const subFolders = root.getFolders();
  while (subFolders.hasNext()) {
    const folder = subFolders.next();
    collectFilesInFolder_(folder, folder.getName(), filesOut);

    // Also scan 1 nested level deeper if teacher organizes sub-subfolders
    const nested = folder.getFolders();
    while (nested.hasNext()) {
      const nf = nested.next();
      collectFilesInFolder_(nf, folder.getName() + ' / ' + nf.getName(), filesOut);
    }
  }

  const result = {
    folderId: WEB_DEMO_FOLDER_ID,
    updatedAt: new Date().toISOString(),
    count: filesOut.length,
    files: filesOut
  };

  try {
    const serialized = JSON.stringify(result);
    if (serialized.length < 95000) {
      cache.put(cacheKey, serialized, CACHE_SECONDS);
    }
  } catch (_) {}

  return result;
}

function collectFilesInFolder_(folder, folderLabel, out) {
  const files = folder.getFiles();
  while (files.hasNext()) {
    const f = files.next();
    const name = f.getName();
    const lower = name.toLowerCase();
    if (!/\.(html?|pdf|docx?|jpg|jpeg|png)$/i.test(lower)) continue;

    let extractedTitle = '';
    if ((lower.endsWith('.html') || lower.endsWith('.htm')) && f.getSize() < 350000) {
      try {
        const headChunk = f.getBlob().getDataAsString('UTF-8').slice(0, 4000);
        const m = headChunk.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        if (m && m[1]) {
          extractedTitle = m[1].replace(/<[^>]+>|\s+/g, ' ').trim();
        }
      } catch (_) {}
    }

    out.push({
      id: f.getId(),
      name: name,
      title: extractedTitle,
      folder: folderLabel,
      mimeType: f.getMimeType(),
      size: f.getSize(),
      updated: f.getLastUpdated().toISOString()
    });
  }
}

function getHtmlFilePayload_(fileId) {
  const file = DriveApp.getFileById(fileId);
  let html = file.getBlob().getDataAsString('UTF-8');

  // Resolve sibling CSS or images in the same Google Drive folder automatically
  const parents = file.getParents();
  if (parents.hasNext()) {
    const parent = parents.next();
    const siblings = {};
    const it = parent.getFiles();
    while (it.hasNext()) {
      const s = it.next();
      siblings[s.getName()] = s;
    }

    // Inline relative <link rel="stylesheet" href="styles.css">
    html = html.replace(/<link[^>]+href=["']([^"':#]+\.css)["'][^>]*>/gi, function (full, cssName) {
      const clean = cssName.replace(/^\.\//, '');
      if (siblings[clean]) {
        const cssText = siblings[clean].getBlob().getDataAsString('UTF-8');
        return '<style>\n' + cssText + '\n</style>';
      }
      return full;
    });

    // Inline relative <img src="diagram.jpg">
    html = html.replace(/(<img[^>]+src=["'])([^"':#]+\.(?:jpg|jpeg|png|gif|webp))(["'])/gi, function (full, pre, imgName, post) {
      const clean = imgName.replace(/^\.\//, '');
      if (siblings[clean] && siblings[clean].getSize() < 1500000) {
        const blob = siblings[clean].getBlob();
        const b64 = Utilities.base64Encode(blob.getBytes());
        return pre + 'data:' + blob.getContentType() + ';base64,' + b64 + post;
      }
      return full;
    });
  }

  return {
    id: file.getId(),
    name: file.getName(),
    html: html
  };
}
