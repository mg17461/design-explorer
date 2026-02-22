export const FONT_SIZE_SCHEMES = {
  small: {
    name: 'Small',
    header: 'text-xs',
    table: 'text-[10px]',
    gallery: 'text-[10px]',
    pagination: 'text-[9px]',
    labels: 'text-[9px]',
    values: 'text-[10px]'
  },
  medium: {
    name: 'Medium',
    header: 'text-sm',
    table: 'text-xs',
    gallery: 'text-xs',
    pagination: 'text-[10px]',
    labels: 'text-[10px]',
    values: 'text-xs'
  },
  large: {
    name: 'Large',
    header: 'text-base',
    table: 'text-sm',
    gallery: 'text-sm',
    pagination: 'text-xs',
    labels: 'text-xs',
    values: 'text-sm'
  }
};

export const FONT_SIZE_KEYS = Object.keys(FONT_SIZE_SCHEMES);

export const getFontSizeClass = (scheme, element) => {
  return FONT_SIZE_SCHEMES[scheme]?.[element] || FONT_SIZE_SCHEMES.medium[element];
};