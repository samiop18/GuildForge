import React, { useEffect, useRef, useState } from 'react';
import { ChevronDownIcon } from './Icons';

const GENDER_OPTIONS = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'others', label: 'Other / Prefer not to say' },
];

export function GenderSelect({
  id = 'gender-select',
  label = 'Gender',
  value = 'others',
  onChange,
  buttonClassName = 'w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2.5 lg:py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none transition-colors',
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const activeOption =
    GENDER_OPTIONS.find((opt) => opt.value === value) || GENDER_OPTIONS[2];

  return (
    <div className="relative" ref={containerRef}>
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-[#A1AAA1] mb-1.5">
          {label}
        </label>
      )}

      <button
        id={id}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`${buttonClassName} flex items-center justify-between gap-2 text-left cursor-pointer ${
          open ? 'border-[#C6F45B]' : ''
        }`}
      >
        <span className="truncate">{activeOption.label}</span>
        <ChevronDownIcon
          className={`w-4 h-4 text-[#A1AAA1] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-[#C6F45B]' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={id}
          className="absolute z-40 mt-1.5 w-full rounded-xl bg-[#101812] border border-[#C6F45B]/30 shadow-2xl py-1.5 overflow-hidden"
        >
          {GENDER_OPTIONS.map((opt) => {
            const isSelected = opt.value === activeOption.value;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full px-3.5 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#151E17] text-[#C6F45B] font-medium'
                      : 'text-[#F5F7F2] hover:bg-[#151E17] hover:text-[#C6F45B]'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C6F45B] shrink-0" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
