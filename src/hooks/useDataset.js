import { useCallback, useEffect, useRef, useState } from 'react';
import { DatasetService } from '../services/DatasetService';
import { GOOGLE_DRIVE_API_KEY } from '../utils/driveConfig';

export function useDataset() {
  const [datasets, setDatasets] = useState([]);
  const [activeDatasetId, setActiveDatasetId] = useState(null);
  const [viewSource, setViewSource] = useState('drive');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const datasetServiceRef = useRef(new DatasetService());
  const urlDatasetLoadedRef = useRef(false);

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

  const loadDatasetFromDriveFolder = useCallback(async (folderUrl, options = {}) => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const newDataset = await datasetServiceRef.current.handleDriveFolderLoad(folderUrl, GOOGLE_DRIVE_API_KEY, options);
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
    if (driveFolderUrl) {
      urlDatasetLoadedRef.current = true;
      loadDatasetFromDriveFolder(driveFolderUrl, {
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
    loadDatasetFromUrl,
    loadDatasetFromDriveFolder,
    currentViewDatasets
  };
}
