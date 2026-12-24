import React, { useState, useMemo } from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import {
  SKILL_DIMENSION_META,
  SKILL_KEYS,
  getProficiencyLabel,
} from '../data/skillDimensions';
import { SkillRadarChart } from '../components/skills/SkillRadarChart';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { OrbitSpinner } from '../components/common/Loaders';
import { CloseIcon, SparkIcon } from '../components/common/Icons';

export function SkillMatrixPage() {
  const { userProfile, updateSkillMatrix, addToast } = useGuildForge();
  const [skills, setSkills] = useState(() => ({ ...userProfile.skills }));
  const [technologies, setTechnologies] = useState(() => ({ ...userProfile.technologies }));
  const [activeDim, setActiveDim] = useState('Frontend');
  const [newTechInputs, setNewTechInputs] = useState({});
  const [saving, setSaving] = useState(false);

  const summary = useMemo(() => {
    const entries = SKILL_KEYS.map((key) => ({ key, score: skills[key] || 0 }));
    const sorted = [...entries].sort((a, b) => b.score - a.score);
    return {
      strongest: sorted[0],
      developing: sorted[sorted.length - 1],
      entries,
    };
  }, [skills]);

  function handleSliderChange(key, value) {
    setSkills((prev) => ({ ...prev, [key]: Number(value) }));
  }

  function handleAddTech(key, e) {
    e.preventDefault();
    const raw = (newTechInputs[key] || '').trim();
    if (!raw) return;
    const current = technologies[key] || [];
    if (current.some((t) => t.toLowerCase() === raw.toLowerCase())) {
      addToast(`${raw} is already listed under ${key}.`, 'neutral');
      return;
    }
    setTechnologies((prev) => ({ ...prev, [key]: [...current, raw] }));
    setNewTechInputs((prev) => ({ ...prev, [key]: '' }));
  }

  function handleRemoveTech(key, tech) {
    setTechnologies((prev) => ({
      ...prev,
      [key]: (prev[key] || []).filter((t) => t !== tech),
    }));
  }

  async function handleSave() {
    setSaving(true);
    try {
      await updateSkillMatrix(skills, technologies);
    } catch (err) {
      addToast(err.message || 'Failed to save skill matrix.', 'neutral');
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    setSkills({ ...userProfile.skills });
    setTechnologies({ ...userProfile.technologies });
    addToast('Reverted unsaved skill matrix changes.', 'neutral');
  }

  return (
    <AppLayout pageTitle="Six-Dimensional Skill Matrix">
      <div className="space-y-7">
        {/* Header */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono uppercase tracking-[0.16em] text-[#C6F45B] mb-1">
              Vector Skill Intelligence
            </div>
            <h2
              className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Configure Your <span className="text-[#C6F45B]">6-Axis</span> Skill Matrix
            </h2>
            <p className="text-sm text-[#A1AAA1] mt-1">
              Adjust proficiency from 0–10 and tag supporting technologies for accurate squad
              complementarity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="ghost" size="sm" onClick={handleReset}>
              Reset Changes
            </Button>
            <Button variant="secondary" size="sm" to="/profile">
              Preview Profile
            </Button>
            <Button variant="primary" size="sm" onClick={handleSave} disabled={saving}>
              {saving ? (
                <span className="inline-flex items-center gap-2">
                  <OrbitSpinner size="xs" tone="dark" />
                  <span>Saving...</span>
                </span>
              ) : (
                'Save Skill Matrix'
              )}
            </Button>
          </div>
        </section>

        {/* Radar + Summary Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Live Radar Chart */}
          <section className="lg:col-span-5 forge-card rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono uppercase tracking-wider text-[#A1AAA1]">
                Live Vector Radar
              </span>
              <Badge tone="lime">0–10 Scale</Badge>
            </div>

            <SkillRadarChart
              skills={skills}
              activeDimension={activeDim}
              onSelectDimension={setActiveDim}
              size={320}
            />

            <p className="text-[11px] text-[#68736A] text-center mt-2">
              Proficiency labels (Beginner–Expert) are presentation guidance, not independently
              verified assessments.
            </p>
          </section>

          {/* Skill Summary + Vibe Coding Spotlight */}
          <div className="lg:col-span-7 space-y-5">
            <section className="forge-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3
                  className="text-lg font-light text-[#F5F7F2]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Skill Distribution Overview
                </h3>
                <span className="text-xs text-[#68736A]">Complementary profile shape</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-xl bg-[#0B100D] border border-[#C6F45B]/30 p-4">
                  <div className="text-xs text-[#A1AAA1]">Strongest Dimension</div>
                  <div className="text-xl font-light text-[#C6F45B] mt-1">
                    {summary.strongest.key}{' '}
                    <span className="font-mono text-sm">({summary.strongest.score}/10)</span>
                  </div>
                  <div className="text-[11px] text-[#68736A] mt-1">
                    {getProficiencyLabel(summary.strongest.score)} guidance tier
                  </div>
                </div>

                <div className="rounded-xl bg-[#0B100D] border border-white/10 p-4">
                  <div className="text-xs text-[#A1AAA1]">Developing Dimension</div>
                  <div className="text-xl font-light text-[#F5F7F2] mt-1">
                    {summary.developing.key}{' '}
                    <span className="font-mono text-sm text-[#A1AAA1]">
                      ({summary.developing.score}/10)
                    </span>
                  </div>
                  <div className="text-[11px] text-[#68736A] mt-1">
                    Ideal gap to pair with complementary teammates
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
                {summary.entries.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActiveDim(item.key)}
                    className={`rounded-xl p-2.5 border text-center transition-colors cursor-pointer ${
                      activeDim === item.key
                        ? 'bg-[#151E17] border-[#C6F45B]/50'
                        : 'bg-[#0B100D] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="text-[11px] text-[#A1AAA1] truncate">{item.key}</div>
                    <div className="text-base font-mono text-[#C6F45B] mt-0.5">{item.score}</div>
                  </button>
                ))}
              </div>
            </section>

            {/* Vibe Coding Dedicated Explanation */}
            <section className="rounded-2xl bg-[#101812] border border-[#C6F45B]/25 p-6 space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#C6F45B]/15 border border-[#C6F45B]/30 flex items-center justify-center text-[#C6F45B]">
                  <SparkIcon className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-base font-medium text-[#F5F7F2]">
                    What is Vibe Coding in GuildForge?
                  </h3>
                  <p className="text-xs text-[#A1AAA1]">
                    Distinct from traditional engineering fundamentals
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[#A1AAA1] leading-relaxed">
                Vibe Coding measures AI-assisted development velocity — combining{' '}
                <span className="text-[#F5F7F2]">AI coding tools</span>,{' '}
                <span className="text-[#F5F7F2]">prompt engineering</span>, and{' '}
                <span className="text-[#F5F7F2]">agentic LLM workflows</span> to ship prototypes
                rapidly alongside core systems architecture.
              </p>
            </section>
          </div>
        </div>

        {/* Interactive Sliders & Supporting Technologies */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {SKILL_DIMENSION_META.map((dim) => {
            const score = skills[dim.key] ?? 0;
            const techs = technologies[dim.key] || [];
            const isSelected = activeDim === dim.key;

            return (
              <div
                key={dim.key}
                onClick={() => setActiveDim(dim.key)}
                className={`forge-card rounded-2xl p-6 space-y-4 ${
                  isSelected ? 'border-[#C6F45B]/45' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-medium text-[#F5F7F2]">{dim.label}</h3>
                    <p className="text-xs text-[#A1AAA1] mt-1">{dim.shortDesc}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-lg font-mono text-[#C6F45B]">{score}/10</div>
                    <div className="text-[11px] text-[#68736A]">{getProficiencyLabel(score)}</div>
                  </div>
                </div>

                {/* Slider */}
                <div>
                  <label htmlFor={`slider-${dim.key}`} className="sr-only">
                    {dim.label} proficiency score
                  </label>
                  <input
                    id={`slider-${dim.key}`}
                    type="range"
                    min="0"
                    max="10"
                    step="1"
                    value={score}
                    onChange={(e) => handleSliderChange(dim.key, e.target.value)}
                    className="w-full accent-[#C6F45B] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-[#68736A] mt-1">
                    <span>0 Beginner</span>
                    <span>5 Intermediate</span>
                    <span>10 Expert</span>
                  </div>
                </div>

                {/* Supporting Technologies */}
                <div className="pt-3 border-t border-white/10 space-y-2.5">
                  <div className="text-xs text-[#A1AAA1]">Supporting Technologies</div>
                  <div className="flex flex-wrap gap-1.5">
                    {techs.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#151E17] border border-white/10 text-xs text-[#F5F7F2]"
                      >
                        <span>{tech}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveTech(dim.key, tech);
                          }}
                          aria-label={`Remove ${tech} from ${dim.label}`}
                          className="text-[#68736A] hover:text-[#C6F45B] cursor-pointer"
                        >
                          <CloseIcon className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => handleAddTech(dim.key, e)}
                    className="flex items-center gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={newTechInputs[dim.key] || ''}
                      onChange={(e) =>
                        setNewTechInputs((prev) => ({ ...prev, [dim.key]: e.target.value }))
                      }
                      placeholder={`Add ${dim.label} tag...`}
                      aria-label={`Add technology to ${dim.label}`}
                      className="flex-1 rounded-lg bg-[#0B100D] border border-white/10 px-3 py-1.5 text-xs text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
                    />
                    <Button type="submit" variant="secondary" size="sm">
                      Add
                    </Button>
                  </form>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </AppLayout>
  );
}
