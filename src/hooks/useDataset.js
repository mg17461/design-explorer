import { useCallback, useEffect, useRef, useState } from 'react';
import { DatasetService } from '../services/DatasetService';
import { DEFAULT_DRIVE_HELPER_URL } from '../utils/driveConfig';
import { loadJSZip } from '../utils/fileUtils';

export function useDataset() {
  const [datasets, setDatasets] = useState([]);
  const [activeDatasetId, setActiveDatasetId] = useState(null);
  const [viewSource, setViewSource] = useState('drive');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const datasetServiceRef = useRef(new DatasetService());
  const urlDatasetLoadedRef = useRef(false);

  useEffect(() => {
    loadJSZip().catch(err => console.error("Failed to load JSZip", err));
  }, []);

  useEffect(() => {
    const currentDs = datasets.find(d => d.id === activeDatasetId);
    if (currentDs && currentDs.type !== viewSource) {
      const firstMatch = datasets.find(d => d.type === viewSource);
      if (firstMatch) {
        setActiveDatasetId(firstMatch.id);
      } else {
        setActiveDatasetId(null);
      }
    } else if (!activeDatasetId) {
      const firstMatch = datasets.find(d => d.type === viewSource);
      if (firstMatch) setActiveDatasetId(firstMatch.id);
    }
  }, [viewSource, datasets]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    await processFileUpload(file);
  };

  const handleFileDrop = async (files) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    await processFileUpload(file);
  };

  const processFileUpload = async (file) => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const newDataset = await datasetServiceRef.current.handleFileUpload(file);
      setDatasets(prev => [...prev, newDataset]);
      setViewSource('uploaded');
      setActiveDatasetId(newDataset.id);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadDatasetFromUrl = useCallback(async (csvUrl, options = {}) => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const newDataset = await datasetServiceRef.current.handleUrlLoad(csvUrl, options);
      setDatasets(prev => [...prev, newDataset]);
      setViewSource('linked');
      setActiveDatasetId(newDataset.id);
      return newDataset;
    } catch (err) {
      setErrorMsg(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDatasetFromDriveFolder = useCallback(async (folderUrl, helperUrl, options = {}) => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const newDataset = await datasetServiceRef.current.handleDriveFolderLoad(folderUrl, helperUrl, options);
      setDatasets(prev => [...prev, newDataset]);
      setViewSource('drive');
      setActiveDatasetId(newDataset.id);
      return newDataset;
    } catch (err) {
      setErrorMsg(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (urlDatasetLoadedRef.current) return;
    const params = new URLSearchParams(window.location.search);
    const driveFolderUrl = params.get('drive') || params.get('folder');
    const driveHelperUrl = params.get('helper') || localStorage.getItem('designExplorerDriveHelperUrl') || DEFAULT_DRIVE_HELPER_URL;
    if (driveFolderUrl) {
      urlDatasetLoadedRef.current = true;
      loadDatasetFromDriveFolder(driveFolderUrl, driveHelperUrl, {
        name: params.get('name') || undefined
      }).catch(err => console.error('Failed to load Google Drive folder:', err));
      return;
    }

    const csvUrl = params.get('csv') || params.get('data');
    if (!csvUrl) return;

    urlDatasetLoadedRef.current = true;
    loadDatasetFromUrl(csvUrl, {
      name: params.get('name') || undefined,
      assetBaseUrl: params.get('assets') || undefined
    }).catch(err => console.error('Failed to load linked CSV:', err));
  }, [loadDatasetFromDriveFolder, loadDatasetFromUrl]);

  const activeDataset = datasets.find(d => d.id === activeDatasetId);
  const currentViewDatasets = datasets.filter(d => d.type === viewSource);

  return {
    datasets,
    activeDataset,
    activeDatasetId,
    setActiveDatasetId,
    viewSource,
    setViewSource,
    loading,
    errorMsg,
    setErrorMsg,
    handleFileUpload,
    handleFileDrop,
    loadDatasetFromUrl,
    loadDatasetFromDriveFolder,
    currentViewDatasets
  };
}
