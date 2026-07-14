import {
  createDataset,
  extractGoogleDriveFolderId,
  normalizeGoogleDriveDownloadUrl
} from '../utils/fileUtils';

const DRIVE_FOLDER_MIME_TYPE = 'application/vnd.google-apps.folder';

const buildDriveApiUrl = (path, params = {}) => {
  const url = new URL(`https://www.googleapis.com/drive/v3/${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, value);
    }
  });
  return url.toString();
};

const driveImageUrl = (fileId) => `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w2000`;

export class DatasetService {
  constructor() {
    this.datasets = [];
    this.objectUrls = [];
  }

  async handleUrlLoad(csvUrl, options = {}, onAddObjectUrl = null) {
    const trimmedUrl = csvUrl?.trim();
    if (!trimmedUrl) throw new Error("Paste a CSV URL first.");

    const normalizedCsvUrl = normalizeGoogleDriveDownloadUrl(trimmedUrl);
    const response = await fetch(normalizedCsvUrl);
    if (!response.ok) {
      throw new Error(`Could not load CSV (${response.status}). Make sure the file is public and allows browser access.`);
    }

    const csvText = await response.text();
    const csvBaseUrl = options.assetBaseUrl || normalizedCsvUrl.slice(0, normalizedCsvUrl.lastIndexOf('/') + 1);
    const datasetName = options.name || this.getNameFromUrl(trimmedUrl);
    const newId = `linked-${Date.now()}`;

    const newDataset = await createDataset(
      newId,
      datasetName,
      'linked',
      csvText,
      null,
      onAddObjectUrl,
      {
        assetBaseUrl: csvBaseUrl,
        normalizeImageUrls: true
      }
    );

    newDataset.sourceUrl = trimmedUrl;
    newDataset.assetBaseUrl = options.assetBaseUrl || '';

    this.datasets.push(newDataset);
    return newDataset;
  }

  async handleDriveFolderLoad(folderUrl, apiKey, options = {}, onAddObjectUrl = null) {
    const folderId = extractGoogleDriveFolderId(folderUrl?.trim());
    if (!folderId) throw new Error("Paste a valid Google Drive folder link.");
    if (!apiKey?.trim()) {
      throw new Error("Google Drive API key is not configured for this app yet.");
    }

    const files = await this.listDriveFolderFiles(folderId, apiKey.trim());
    const csvFile = files.find(file => file.name.toLowerCase() === 'data.csv');
    if (!csvFile) throw new Error("Could not find data.csv in that Google Drive folder.");

    const csvResponse = await fetch(buildDriveApiUrl(`files/${csvFile.id}`, {
      alt: 'media',
      key: apiKey.trim(),
      supportsAllDrives: 'true'
    }));
    if (!csvResponse.ok) {
      throw new Error(`Could not download data.csv from Drive (${csvResponse.status}). Make sure the file is shared with "Anyone with the link can view".`);
    }

    const csvText = await csvResponse.text();
    const imageUrlMap = files.reduce((map, file) => {
      if (file.id !== csvFile.id && file.mimeType !== DRIVE_FOLDER_MIME_TYPE) {
        map[file.name] = driveImageUrl(file.id);
      }
      return map;
    }, {});

    const datasetName = options.name || await this.getDriveFolderName(folderId, apiKey.trim()).catch(() => 'Google Drive Project');
    const newId = `drive-${Date.now()}`;
    const newDataset = await createDataset(
      newId,
      datasetName,
      'drive',
      csvText,
      null,
      onAddObjectUrl,
      {
        imageUrlMap,
        normalizeImageUrls: true
      }
    );

    newDataset.sourceUrl = folderUrl.trim();
    newDataset.folderId = folderId;
    newDataset.fileCount = files.length;

    this.datasets.push(newDataset);
    return newDataset;
  }

  async listDriveFolderFiles(folderId, apiKey) {
    const files = [];
    let pageToken = '';

    do {
      const response = await fetch(buildDriveApiUrl('files', {
        key: apiKey,
        q: `'${folderId}' in parents and trashed = false`,
        fields: 'nextPageToken,files(id,name,mimeType)',
        pageSize: '1000',
        pageToken,
        includeItemsFromAllDrives: 'true',
        supportsAllDrives: 'true'
      }));

      if (!response.ok) {
        const message = response.status === 403
          ? 'Google Drive refused access. Check that the folder is public and the app API key is restricted to this website with Drive API enabled.'
          : `Could not list Google Drive folder (${response.status}).`;
        throw new Error(message);
      }

      const body = await response.json();
      files.push(...(body.files || []));
      pageToken = body.nextPageToken || '';
    } while (pageToken);

    return files;
  }

  async getDriveFolderName(folderId, apiKey) {
    const response = await fetch(buildDriveApiUrl(`files/${folderId}`, {
      key: apiKey,
      fields: 'name',
      supportsAllDrives: 'true'
    }));

    if (!response.ok) throw new Error('Could not read folder name.');
    const folder = await response.json();
    return folder.name || 'Google Drive Project';
  }

  getNameFromUrl(url) {
    try {
      const parsedUrl = new URL(url);
      const fileName = parsedUrl.pathname.split('/').filter(Boolean).pop();
      return fileName ? decodeURIComponent(fileName).replace(/\.[^.]+$/, '') : 'Linked CSV';
    } catch {
      return 'Linked CSV';
    }
  }

  getDatasetsByType(type) {
    return this.datasets.filter(d => d.type === type);
  }

  getDatasetById(id) {
    return this.datasets.find(d => d.id === id);
  }

  clearObjectUrls() {
    this.objectUrls.forEach(url => URL.revokeObjectURL(url));
    this.objectUrls = [];
  }
}
