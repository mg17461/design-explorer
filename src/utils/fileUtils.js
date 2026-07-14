export const loadJSZip = () => {
  return new Promise((resolve, reject) => {
    if (window.JSZip) return resolve(window.JSZip);
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    script.onload = () => resolve(window.JSZip);
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

const parseCsv = (csvText) => {
  const rows = [];
  let row = [];
  let value = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i += 1) {
    const char = csvText[i];
    const nextChar = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        value += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === ',' && !inQuotes) {
      row.push(value.trim());
      value = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') i += 1;
      row.push(value.trim());
      value = '';
      if (row.some(cell => cell.length > 0)) rows.push(row);
      row = [];
      continue;
    }

    value += char;
  }

  row.push(value.trim());
  if (row.some(cell => cell.length > 0)) rows.push(row);
  return rows;
};

export const extractGoogleDriveFileId = (url) => {
  if (!url || typeof url !== 'string' || !url.includes('drive.google.com')) return null;

  const patterns = [
    /\/file\/d\/([^/]+)/,
    /[?&]id=([^&]+)/,
    /\/open\?id=([^&]+)/,
    /\/uc\?[^#]*id=([^&]+)/
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) return decodeURIComponent(match[1]);
  }

  return null;
};

export const extractGoogleDriveFolderId = (url) => {
  if (!url || typeof url !== 'string') return null;

  const patterns = [
    /\/folders\/([^/?#]+)/,
    /[?&]id=([^&]+)/
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) return decodeURIComponent(match[1]);
  }

  return null;
};

export const normalizeGoogleDriveImageUrl = (url) => {
  const fileId = extractGoogleDriveFileId(url);
  if (!fileId) return url;
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(fileId)}&sz=w2000`;
};

export const normalizeGoogleDriveDownloadUrl = (url) => {
  const fileId = extractGoogleDriveFileId(url);
  if (!fileId) return url;
  return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`;
};

const isAbsoluteUrl = (value) => /^[a-z][a-z0-9+.-]*:/i.test(value);

const optionsImageUrl = (value, options = {}) => {
  const imageUrlMap = options?.imageUrlMap;
  if (!imageUrlMap || !value) return null;

  const rawValue = String(value).trim();
  const fileName = rawValue.split('/').pop();
  return imageUrlMap[rawValue] || imageUrlMap[fileName] || null;
};

const resolveImageValue = (value, options = {}) => {
  if (!value || typeof value !== 'string') return value;

  const { assetBaseUrl = '', normalizeImageUrls = true } = options;
  let resolved = value.trim();
  const mappedUrl = optionsImageUrl(value, options);
  if (mappedUrl) return mappedUrl;

  if (normalizeImageUrls) {
    resolved = normalizeGoogleDriveImageUrl(resolved);
  }

  if (assetBaseUrl && !isAbsoluteUrl(resolved) && !resolved.startsWith('/')) {
    try {
      resolved = new URL(resolved, assetBaseUrl).toString();
    } catch (error) {
      console.warn('Could not resolve image path against asset base URL:', { value, assetBaseUrl, error });
    }
  }

  return resolved;
};

const coerceCsvValue = (value, isImageColumn = false) => {
  if (isImageColumn) return value;
  if (value === '') return '';
  const numericValue = Number(value);
  return Number.isNaN(numericValue) ? value : numericValue;
};

export const createDataset = async (
  id,
  name,
  type,
  csvText,
  zipObject = null,
  onAddObjectUrl = null,
  options = {}
) => {
  console.log(`createDataset called: id=${id}, name=${name}, type=${type}`);
  const rows = parseCsv(csvText);
  if (rows.length < 2) throw new Error("CSV file is empty or invalid");

  const headers = rows[0].map(h => h.trim());
  const cols = { in: [], out: [], img: [] };
  headers.forEach(h => {
    if (h.startsWith('in:')) cols.in.push(h);
    else if (h.startsWith('out:')) cols.out.push(h);
    else if (h.startsWith('img:')) cols.img.push(h);
  });
  console.log(`Columns: in=${cols.in.length}, out=${cols.out.length}, img=${cols.img.length}`);

  const parsedData = await Promise.all(rows.slice(1).map(async (values, idx) => {
    const row = { id: idx };
    await Promise.all(headers.map(async (header, i) => {
      let val = values[i] ?? '';
      if (header.startsWith('img:') && val) {
         const originalFileName = val.split('/').pop();
         row[`_imgName_${header}`] = originalFileName;
         if (type === 'builtin') {
             val = `/${id}/${val}`;
         } else if (zipObject) {
             let file = zipObject.file(val);
             if (!file) {
                 const fileName = val.split('/').pop();
                 const files = Object.keys(zipObject.files);
                 const match = files.find(f => f.endsWith(fileName) && !f.startsWith('__MACOSX'));
                 if (match) file = zipObject.file(match);
             }
             if (file) {
                 const blob = await file.async('blob');
                 val = URL.createObjectURL(blob);
                 if (onAddObjectUrl) {
                     onAddObjectUrl(val);
                 }
             }
         } else {
             val = resolveImageValue(val, options);
         }
      }
      row[header] = coerceCsvValue(val, header.startsWith('img:'));
    }));
    return row;
  }));

  const numericCols = [...cols.in, ...cols.out].filter(col => {
    return parsedData.some(row => typeof row[col] === 'number');
  });

  const stringCols = [...cols.in, ...cols.out].filter(col => {
    return parsedData.some(row => typeof row[col] === 'string');
  });

  const calculatedRanges = {};
  numericCols.forEach(col => {
    const values = parsedData.map(d => d[col]).filter(v => typeof v === 'number');
    if (values.length > 0) {
      calculatedRanges[col] = { min: Math.min(...values), max: Math.max(...values) };
    }
  });

  let bestCol = '';
  let maxUnique = -1;
  numericCols.forEach(col => {
    const unique = new Set(parsedData.map(r => r[col])).size;
    if (unique > maxUnique) { maxUnique = unique; bestCol = col; }
  });
  if (!bestCol && cols.out.length > 0) bestCol = cols.out[0];
  if (!bestCol && cols.in.length > 0) bestCol = cols.in[0];

  return {
    id, name, type,
    data: parsedData,
    columns: cols,
    numericCols,
    stringCols,
    ranges: calculatedRanges,
    defaultColorBy: bestCol,
    defaultImgCol: cols.img.length > 0 ? cols.img[0] : null
  };
};

export const loadBuiltinDatasets = async (onAddObjectUrl = null) => {
  const datasetFolders = ['Multiple -Image-Layouts', 'daylight-factor', 'box-without-img'];
  const loadedDatasets = [];
  for (const folder of datasetFolders) {
    try {
      const csvUrl = `/${folder}/data.csv`;
      console.log(`Loading dataset from: ${csvUrl}`);
      const csvResponse = await fetch(csvUrl);
      console.log(`Response status: ${csvResponse.status}, ok: ${csvResponse.ok}`);
      if (!csvResponse.ok) continue;
      
      const csvText = await csvResponse.text();
      console.log(`CSV loaded for ${folder}, lines: ${csvText.split('\n').length}`);
      const dataset = await createDataset(
        folder,
        folder.replace(/-/g, ' '),
        'builtin',
        csvText,
        null,
        onAddObjectUrl
      );
      
      if (dataset) {
        loadedDatasets.push(dataset);
        console.log(`Dataset ${folder} loaded successfully, ${dataset.data.length} rows`);
      }
    } catch (e) {
      console.error(`Failed to load dataset ${folder}:`, e);
    }
  }
  console.log(`Total loaded datasets: ${loadedDatasets.length}`);
  return loadedDatasets;
};
