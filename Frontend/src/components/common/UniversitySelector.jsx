import React, { useEffect, useState } from 'react';
import { universityService } from '../../services/university.service';

export function UniversitySelector({
  id = 'university-input',
  label = 'University',
  universityId = '',
  universityName = '',
  onChange,
  placeholder = 'Search or enter your university...',
  helperText = '',
  inputClassName = 'w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none',
}) {
  const [options, setOptions] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await universityService.listUniversities(universityName || '', 15);
        if (active) {
          setOptions(res.data?.universities || []);
        }
      } catch {
        if (active) setOptions([]);
      }
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [universityName]);

  const trimmed = (universityName || '').trim().toLowerCase();
  const exactMatch = options.find((u) => u.name.toLowerCase() === trimmed);

  return (
    <div className="relative">
      {label && (
        <label htmlFor={id} className="block text-xs text-[#A1AAA1] mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          type="text"
          value={universityName || ''}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 160)}
          onChange={(e) => {
            onChange({ universityId: '', university: e.target.value });
            setOpen(true);
          }}
          placeholder={placeholder}
          autoComplete="off"
          className={inputClassName}
        />
        {universityId && (
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-[#C6F45B] bg-[#C6F45B]/10 border border-[#C6F45B]/30 px-1.5 py-0.5 rounded">
            Linked
          </span>
        )}
      </div>

      {helperText && <p className="text-[11px] text-[#68736A] mt-1">{helperText}</p>}

      {open && (options.length > 0 || (trimmed && !exactMatch)) && (
        <div className="absolute z-30 mt-1.5 w-full rounded-xl bg-[#101812] border border-white/15 shadow-xl max-h-48 overflow-y-auto py-1">
          {options.map((uni) => (
            <button
              key={uni.id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                onChange({ universityId: uni.id, university: uni.name });
                setOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-xs text-[#F5F7F2] hover:bg-[#151E17] hover:text-[#C6F45B] flex items-center justify-between cursor-pointer"
            >
              <span className="truncate">{uni.name}</span>
              {uni.shortName && (
                <span className="text-[10px] font-mono text-[#68736A] ml-2 shrink-0">
                  {uni.shortName}
                </span>
              )}
            </button>
          ))}
          {trimmed && !exactMatch && (
            <div className="px-3 py-2 text-[11px] text-[#A1AAA1] border-t border-white/10">
              Save to create &amp; link <strong className="text-[#C6F45B]">{universityName.trim()}</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
