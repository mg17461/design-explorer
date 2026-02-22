import { Type } from 'lucide-react';
import { FONT_SIZE_SCHEMES } from '../../utils/fontSizeUtils';

export const FontSizeControl = ({ fontSizeScheme, onChange }) => {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-medium text-zinc-500 uppercase">Font Size</span>
      <div className="relative">
        <select 
          value={fontSizeScheme} 
          onChange={(e) => onChange(e.target.value)}
          className="text-[10px] border border-zinc-200 rounded-sm px-2 py-0.5 bg-white focus:outline-none focus:border-zinc-400 text-zinc-700 cursor-pointer"
        >
          {Object.keys(FONT_SIZE_SCHEMES).map(key => (
            <option key={key} value={key}>{FONT_SIZE_SCHEMES[key].name}</option>
          ))}
        </select>
      </div>
    </div>
  );
};