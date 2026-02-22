import { Filter } from 'lucide-react';
import { getColor } from '../../utils/colorUtils';
import { cleanName } from '../../utils/constants';
import { Pagination } from '../ui/Pagination';
import { useState, useEffect, useRef, useCallback } from 'react';

export const GalleryGrid = ({ 
  sortedData, 
  galleryActiveId, 
  selectedIds, 
  setGalleryActiveId, 
  toggleRowSelection, 
  activeImgCol, 
  colorBy, 
  ranges, 
  paletteName,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  fontSizeScheme
}) => {
  const containerRef = useRef(null);
  const [calculatedItemsPerPage, setCalculatedItemsPerPage] = useState(itemsPerPage);
  const [thumbnailScale, setThumbnailScale] = useState(1);

  const calculateItemsPerPage = useCallback(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;

    const thumbnailSize = 56;
    const gap = 12;
    const padding = 16;
    const paginationHeight = 50;

    const availableWidth = containerWidth - padding * 2;
    const availableHeight = containerHeight - paginationHeight - padding * 2;

    const itemsPerRow = Math.floor((availableWidth + gap) / (thumbnailSize + gap));
    const rowsPerPage = Math.floor((availableHeight + gap) / (thumbnailSize + gap));

    const newItemsPerPage = Math.max(1, itemsPerRow * rowsPerPage);
    setCalculatedItemsPerPage(newItemsPerPage);

    if (onItemsPerPageChange) {
      onItemsPerPageChange(newItemsPerPage);
    }
  }, [onItemsPerPageChange]);

  const calculateThumbnailScale = useCallback(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;

    const thumbnailSize = 56;
    const gap = 12;
    const padding = 16;
    const paginationHeight = 50;

    const availableWidth = containerWidth - padding * 2;
    const availableHeight = containerHeight - paginationHeight - padding * 2;

    const itemsPerRow = Math.floor((availableWidth + gap) / (thumbnailSize + gap));
    const rowsPerPage = Math.floor((availableHeight + gap) / (thumbnailSize + gap));
    const maxItemsPerPage = itemsPerRow * rowsPerPage;

    const totalPages = Math.ceil(sortedData.length / maxItemsPerPage);
    const startIndex = (currentPage - 1) * maxItemsPerPage;
    const endIndex = Math.min(startIndex + maxItemsPerPage, sortedData.length);
    const currentItemsCount = endIndex - startIndex;

    if (currentItemsCount < maxItemsPerPage) {
      const idealItemsPerRow = Math.ceil(Math.sqrt(currentItemsCount * (availableWidth / availableHeight)));
      const idealRowsPerPage = Math.ceil(currentItemsCount / idealItemsPerRow);

      const scaleWidth = (availableWidth - (idealItemsPerRow - 1) * gap) / (idealItemsPerRow * thumbnailSize);
      const scaleHeight = (availableHeight - (idealRowsPerPage - 1) * gap) / (idealRowsPerPage * thumbnailSize);
      const newScale = Math.min(scaleWidth, scaleHeight);

      const maxScale = 2.5;
      const minScale = 1;
      const clampedScale = Math.max(minScale, Math.min(maxScale, newScale));

      setThumbnailScale(clampedScale);
    } else {
      setThumbnailScale(1);
    }
  }, [sortedData.length, currentPage]);

  useEffect(() => {
    calculateItemsPerPage();
    calculateThumbnailScale();

    const resizeObserver = new ResizeObserver(() => {
      calculateItemsPerPage();
      calculateThumbnailScale();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [calculateItemsPerPage, calculateThumbnailScale]);

  if (sortedData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-zinc-400">
        <Filter size={24} className="mb-2 opacity-30" />
        <span className="text-xs">No items found</span>
      </div>
    );
  }

  const totalPages = Math.ceil(sortedData.length / calculatedItemsPerPage);
  const startIndex = (currentPage - 1) * calculatedItemsPerPage;
  const endIndex = startIndex + calculatedItemsPerPage;
  const paginatedData = sortedData.slice(startIndex, endIndex);

  return (
    <div ref={containerRef} className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="flex flex-wrap gap-3 content-start justify-center p-4">
          {paginatedData.map(row => {
            const isActive = row.id === galleryActiveId;
            const isSelected = selectedIds.has(row.id);
            
            let borderColor = 'transparent';
            if (colorBy && ranges[colorBy]) {
              borderColor = getColor(row[colorBy], ranges[colorBy].min, ranges[colorBy].max, paletteName);
            }

            const thumbnailSize = 56 * thumbnailScale;

            return (
              <button
                key={row.id}
                onClick={() => {
                  setGalleryActiveId(row.id);
                  toggleRowSelection(row.id);
                }}
                className={`relative rounded-full overflow-hidden transition-all duration-300 border-2 
                  ${isSelected ? 'scale-110 shadow-lg ring-2 ring-offset-2 ring-cyan-500 opacity-100 z-10' : 'opacity-100 scale-100 grayscale-[0.3] hover:grayscale-0'}
                  ${!isSelected && isActive ? 'ring-2 ring-offset-1 ring-zinc-300 z-10' : ''}
                  ${!isSelected && selectedIds.size > 0 ? 'opacity-40 hover:opacity-80 hover:scale-105' : ''}
                  hover:z-10
                `}
                style={{ 
                  width: `${thumbnailSize}px`,
                  height: `${thumbnailSize}px`,
                  borderColor: borderColor
                }}
                title={`ID: ${row.id}`}
              >
                {activeImgCol ? (
                  <img 
                    src={row[activeImgCol]} 
                    alt="" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-white flex items-center justify-center text-zinc-300 font-mono" style={{ fontSize: `${10 * thumbnailScale}px` }}>
                    #{row.id}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
      
      <Pagination 
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        totalItems={sortedData.length}
        itemsPerPage={calculatedItemsPerPage}
        fontSizeScheme={fontSizeScheme}
      />
    </div>
  );
};