import React, { useRef, useState } from 'react';
import { TEAM_AVATAR_PRESETS } from '../../data/teamAvatars';
import { processAvatarFile } from '../../utils/imageUpload';
import { UserAvatar } from '../common/UserAvatar';
import { Button } from '../common/Button';

export function SquadAvatarPicker({ value, initials = 'SQ', onChange, label = 'Team Avatar' }) {
  const fileInputRef = useRef(null);
  const [uploadError, setUploadError] = useState('');

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      setUploadError('');
      const dataUrl = await processAvatarFile(file);
      onChange(dataUrl);
    } catch (err) {
      setUploadError(err.message || 'Unable to process image.');
    }
  }

  return (
    <div className="rounded-xl bg-[#0B100D] border border-white/10 p-4 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <UserAvatar
            src={value}
            initials={initials}
            alt="Team avatar preview"
            className="w-16 h-16 rounded-2xl bg-[#151E17] border-2 border-[#C6F45B]/45"
            textClassName="text-lg font-mono font-medium text-[#C6F45B]"
          />
          <div>
            <div className="text-xs font-medium text-[#F5F7F2]">{label}</div>
            <div className="text-[11px] text-[#68736A] mt-0.5">
              Choose a Lime Forge emblem or upload PNG, JPG, WEBP, SVG (max 5MB)
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Upload team avatar"
          />
          <Button
            type="button"
            variant="outlineLime"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            Upload Avatar
          </Button>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setUploadError('');
                onChange('');
              }}
            >
              Use Initials
            </Button>
          )}
        </div>
      </div>

      {uploadError && <p className="text-xs text-red-400">{uploadError}</p>}

      <div className="space-y-2 pt-2 border-t border-white/10">
        <div className="text-[11px] text-[#A1AAA1]">Preset Team Avatars</div>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
          {TEAM_AVATAR_PRESETS.map((preset) => {
            const isSelected = value === preset.src;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setUploadError('');
                  onChange(preset.src);
                }}
                title={preset.label}
                aria-label={`Choose ${preset.label} team avatar`}
                aria-pressed={isSelected}
                className={`group relative rounded-xl p-1 bg-[#151E17] border transition-all cursor-pointer flex items-center justify-center ${
                  isSelected
                    ? 'border-[#C6F45B] ring-2 ring-[#C6F45B]/30 scale-105'
                    : 'border-white/10 hover:border-[#C6F45B]/45'
                }`}
              >
                <img
                  src={preset.src}
                  alt={preset.label}
                  className="w-10 h-10 rounded-lg object-cover"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
