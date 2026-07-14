const IMAGE_SIZE = 'w2000';
// Optional safety guard. Leave blank to allow any folder the script owner can access.
// Set this to a Google Drive folder ID to only allow projects inside that parent folder.
const ALLOWED_PARENT_FOLDER_ID = '';

function doGet(event) {
  const callback = String(event.parameter.callback || '').trim();

  try {
    const folderId = extractFolderId_(event.parameter.folder || event.parameter.folderId || '');
    if (!folderId) {
      throw new Error('Missing or invalid Google Drive folder id.');
    }

    const folder = DriveApp.getFolderById(folderId);
    assertFolderAllowed_(folder);
    const files = folder.getFiles();
    const imageUrlMap = {};
    let csvFile = null;
    let fileCount = 0;

    while (files.hasNext()) {
      const file = files.next();
      const fileName = file.getName();
      fileCount += 1;

      if (fileName.toLowerCase() === 'data.csv') {
        csvFile = file;
      } else {
        imageUrlMap[fileName] = driveImageUrl_(file.getId());
      }
    }

    if (!csvFile) {
      throw new Error('Could not find data.csv in this folder.');
    }

    return respond_({
      ok: true,
      folderId,
      folderName: folder.getName(),
      csvText: csvFile.getBlob().getDataAsString(),
      imageUrlMap,
      fileCount
    }, callback);
  } catch (error) {
    return respond_({
      ok: false,
      error: error && error.message ? error.message : String(error)
    }, callback);
  }
}

function assertFolderAllowed_(folder) {
  if (!ALLOWED_PARENT_FOLDER_ID) return;

  const parents = folder.getParents();
  while (parents.hasNext()) {
    if (parents.next().getId() === ALLOWED_PARENT_FOLDER_ID) return;
  }

  throw new Error('This folder is not inside the allowed Design Explorer projects folder.');
}

function extractFolderId_(value) {
  const text = String(value || '').trim();
  const folderMatch = text.match(/\/folders\/([^/?#]+)/);
  if (folderMatch && folderMatch[1]) return folderMatch[1];

  const idMatch = text.match(/[?&]id=([^&]+)/);
  if (idMatch && idMatch[1]) return decodeURIComponent(idMatch[1]);

  if (/^[a-zA-Z0-9_-]+$/.test(text)) return text;
  return '';
}

function driveImageUrl_(fileId) {
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=${IMAGE_SIZE}`;
}

function respond_(payload, callback) {
  const json = JSON.stringify(payload);

  if (callback) {
    if (!/^[a-zA-Z_$][\w$]*(\.[a-zA-Z_$][\w$]*)*$/.test(callback)) {
      throw new Error('Invalid JSONP callback name.');
    }

    return ContentService
      .createTextOutput(`${callback}(${json});`)
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService
    .createTextOutput(json)
    .setMimeType(ContentService.MimeType.JSON);
}
