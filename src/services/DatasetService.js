import {
  createDataset,
  extractGoogleDriveFolderId,
  loadBuiltinDatasets,
  loadJSZip,
  normalizeGoogleDriveDownloadUrl
} from '../utils/fileUtils';

const jsonpRequest = (baseUrl, params = {}) => {
  return new Promise((resolve, reject) => {
    const callbackName = `designExplorerDrive_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const script = document.createElement('script');
    const url = new URL(baseUrl);

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value);
      }
    });
    url.searchParams.set('callback', callbackName);

    const cleanup = () => {
      delete window[callbackName];
      script.remove();
    };

    window[callbackName] = (payload) => {
      cleanup();
      resolve(payload);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error('Could not reach the Google Drive helper. Check the Apps Script deployment URL.'));
    };

    script.src = url.toString();
    document.head.appendChild(script);
  });
};

export class DatasetService {
  constructor() {
    this.datasets = [];
    this.objectUrls = [];
  }

  async loadBuiltin(onAddObjectUrl = null) {
    try {
      const loadedDatasets = await loadBuiltinDatasets((url) => {
        this.objectUrls.push(url);
        if (onAddObjectUrl) onAddObjectUrl(url);
      });
      this.datasets = loadedDatasets;
      return loadedDatasets;
    } catch (e) {
      console.error('Failed to load builtin datasets:', e);
      return [];
    }
  }

  async handleFileUpload(file, onAddObjectUrl = null) {
    const newId = `upload-${Date.now()}`;
    let newDataset = null;

    if (file.name.endsWith('.zip')) {
      const JSZip = await loadJSZip();
      const zip = new JSZip();
      const zipContent = await zip.loadAsync(file);
      const csvFileName = Object.keys(zipContent.files).find(f => f.match(/data\.csv$/i));
      if (!csvFileName) throw new Error("Could not find 'data.csv' in the zip file.");
      const csvText = await zipContent.file(csvFileName).async("string");
      newDataset = await createDataset(newId, file.name, 'uploaded', csvText, zipContent, (url) => {
        this.objectUrls.push(url);
        if (onAddObjectUrl) onAddObjectUrl(url);
      });
    } else if (file.name.endsWith('.csv')) {
      const text = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = e => resolve(e.target.result);
        reader.readAsText(file);
      });
      newDataset = await createDataset(newId, file.name, 'uploaded', text, null, null, { normalizeImageUrls: true });
    } else {
      throw new Error("Unsupported format");
    }

    if (newDataset) {
      this.datasets.push(newDataset);
      return newDataset;
    }
    throw new Error("Failed to create dataset");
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

  async handleDriveFolderLoad(folderUrl, helperUrl, options = {}, onAddObjectUrl = null) {
    const folderId = extractGoogleDriveFolderId(folderUrl?.trim());
    if (!folderId) throw new Error("Paste a valid Google Drive folder link.");
    if (!helperUrl?.trim()) throw new Error("Paste the Google Drive helper URL. Clients will not need to type this when it is included in a shared link.");

    const payload = await jsonpRequest(helperUrl.trim(), { folder: folderId });
    if (!payload?.ok) {
      throw new Error(payload?.error || 'The Google Drive helper could not load this folder.');
    }

    const csvText = payload.csvText;
    const imageUrlMap = payload.imageUrlMap || {};
    const datasetName = options.name || payload.folderName || 'Google Drive Project';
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
    newDataset.helperUrl = helperUrl.trim();
    newDataset.folderId = folderId;
    newDataset.fileCount = payload.fileCount;

    this.datasets.push(newDataset);
    return newDataset;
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
