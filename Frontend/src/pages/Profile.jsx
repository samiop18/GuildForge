import React, { useState } from 'react';

const Profile = () => {
  // Mock data matching the design image
  const [formData, setFormData] = useState({
    name: 'Samitesh Panda',
    university: 'VSSUT Burla',
    githubId: 'samitesh',
    leetcode: '',
    bio: 'Passionate builder looking for high-impact hackathons. I specialize in scalable microservices.',
    avatar: '', 
    skillMatrix: {
      frontend: 6,
      backend: 8,
      aiml: 3,
      uiux: 5,
      devops: 7,
      vibeCoding: 5, 
    },
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSkillChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      skillMatrix: {
        ...prev.skillMatrix,
        [key]: parseInt(value, 10)
      }
    }));
  };

  // Radar Chart Configuration
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 40; 

  const skills = [
    { key: 'frontend', label: 'Frontend' },
    { key: 'backend', label: 'Backend' },
    { key: 'aiml', label: 'AIML' },
    { key: 'vibeCoding', label: 'Vibe Coding' },
    { key: 'uiux', label: 'UI/UX' },
    { key: 'devops', label: 'Cloud/DevOps' },
  ];

  const getCoordinates = (value, index) => {
    const angle = (Math.PI / 3) * index - Math.PI / 2;
    const distance = (value / 10) * radius;
    return {
      x: cx + distance * Math.cos(angle),
      y: cy + distance * Math.sin(angle),
    };
  };

  const polygonPoints = skills
    .map((skill, index) => {
      const { x, y } = getCoordinates(formData.skillMatrix[skill.key] || 0, index);
      return `${x},${y}`;
    })
    .join(' ');

  const webLevels = [2, 4, 6, 8, 10];

  return (
    <div className="min-h-screen bg-linear-to-tr from-black to-green-900 text-zinc-300 p-4 md:p-10 font-sans selection:bg-emerald-500/30 flex items-center justify-center">
      <div className="max-w-6xl w-full space-y-6">
        
        {/* Page Header */}
        <div>
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-zinc-100 to-zinc-500 tracking-tight">
            Profile <span className="text-green-600">Matrix</span>
          </h1>
          <p className="text-zinc-500 mt-1 text-sm font-medium">
            Calibrate your neural vectors to perfectly adjust how the ML Engine parses your squad applications.
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-linear-to-l from-green-950 via-black to-green-950 rounded-3xl p-8 border border-zinc-800/50 shadow-2xl relative overflow-hidden">
          
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/3 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none"></div>

          {/* Top Profile Summary */}
          <div className="flex items-center gap-6 mb-12 relative z-10">
            <div className="relative group">
              <div className="absolute inset-0 bg-emerald-500 rounded-full blur-[15px] opacity-30 group-hover:opacity-50 transition-opacity"></div>
              {formData.avatar ? (
                <img src={formData.avatar} alt={formData.name} className="relative w-28 h-28 rounded-full border-4 border-emerald-500/50 object-cover shadow-[0_0_20px_rgba(16,185,129,0.3)]" />
              ) : (
                <div className="relative w-28 h-28 rounded-full border-4 border-emerald-500/50 bg-green-900 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                  <span className="text-4xl font-bold text-emerald-400">
                    {formData.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
            
            <div className="flex flex-col justify-center">
              <div className="flex items-center gap-3">
                <h2 className="text-[28px] font-extrabold text-zinc-100 tracking-tight">{formData.name}</h2>
                <span className="px-2 py-1 rounded bg-zinc-950 text-emerald-500 text-[10px] font-bold border border-zinc-800 flex items-center gap-1.5 uppercase tracking-wider">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                  Verified Vector
                </span>
              </div>
              <p className="text-zinc-400 text-sm font-medium mt-1">
                Level 4 Matrix Construct | {formData.university}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 relative z-10">
            
            {/* Left Column - Forms */}
            <div className="space-y-10">
              
              {/* OPERATOR BASELINE */}
              <div className="space-y-5">
                <h3 className="text-[11px] font-bold tracking-[0.2em] text-emerald-500 uppercase border-b border-zinc-800/50 pb-2">Operator Baseline</h3>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Full Name</label>
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name} 
                    onChange={handleInputChange}
                    style={{ boxShadow: "inset 0 2px 10px rgba(0,0,0,0.5)" }}
                    className="w-full bg-green-900/40 border border-green-800/50 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-sm text-zinc-200 outline-none transition-colors font-semibold" 
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Operational Base (College/University)</label>
                  <input 
                    type="text" 
                    name="university"
                    value={formData.university} 
                    onChange={handleInputChange}
                    style={{ boxShadow: "inset 0 2px 10px rgba(0,0,0,0.5)" }}
                    className="w-full bg-green-900/40 border border-green-800/50 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-sm text-zinc-200 outline-none transition-colors font-semibold" 
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Transmission (Bio)</label>
                  <textarea 
                    rows={3} 
                    name="bio"
                    value={formData.bio} 
                    onChange={handleInputChange}
                    style={{ boxShadow: "inset 0 2px 10px rgba(0,0,0,0.5)" }}
                    className="w-full bg-green-900/40 border border-green-800/50 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-sm text-zinc-200 outline-none transition-colors resize-none font-semibold" 
                  />
                </div>
              </div>

              {/* WEB & CODE INTEGRATIONS */}
              <div className="space-y-5">
                <h3 className="text-[11px] font-bold tracking-[0.2em] text-emerald-500 uppercase border-b border-zinc-800/50 pb-2">Web & Code Integrations</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path><path d="M9 18c-4.51 2-5-2-7-2"></path></svg> 
                      Github Profile Array
                    </label>
                    <input 
                      type="text" 
                      name="githubId"
                      value={formData.githubId} 
                      onChange={handleInputChange}
                      style={{ boxShadow: "inset 0 2px 10px rgba(0,0,0,0.5)" }}
                      className="w-full bg-green-900/40 border border-green-800/50 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-sm text-zinc-400 outline-none transition-colors font-mono" 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg> 
                      Leetcode Handle
                    </label>
                    <input 
                      type="text" 
                      name="leetcode"
                      placeholder="leetcode.com/..." 
                      value={formData.leetcode}
                      onChange={handleInputChange}
                      style={{ boxShadow: "inset 0 2px 10px rgba(0,0,0,0.5)" }}
                      className="w-full bg-green-900/40 border border-green-800/50 focus:border-emerald-500/50 rounded-xl px-4 py-3 text-sm text-zinc-400 outline-none transition-colors font-mono" 
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column - Vector Matrix */}
            <div className="space-y-6">
              
              {/* Radar Chart Box */}
              <div className="bg-black/40 rounded-3xl border border-green-900/50 p-6 flex justify-center items-center h-[320px] shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] relative">
                <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="drop-shadow-2xl relative z-10">
                  {webLevels.map((level, i) => {
                    const points = skills
                      .map((_, index) => {
                        const { x, y } = getCoordinates(level, index);
                        return `${x},${y}`;
                      })
                      .join(' ');
                    
                    return (
                      <polygon
                        key={`web-${level}`}
                        points={points}
                        fill="none"
                        stroke={i === webLevels.length - 1 ? "#3f3f46" : "#27272a"} 
                        strokeWidth={1}
                        className="transition-all duration-500"
                      />
                    );
                  })}

                  {skills.map((_, index) => {
                    const { x, y } = getCoordinates(10, index);
                    return (
                      <line
                        key={`axis-${index}`}
                        x1={cx}
                        y1={cy}
                        x2={x}
                        y2={y}
                        stroke="#3f3f46" 
                        strokeWidth={1}
                        strokeDasharray="4 4"
                      />
                    );
                  })}

                  <polygon
                    points={polygonPoints}
                    fill="rgba(16, 185, 129, 0.2)" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    strokeLinejoin="round"
                    className="transition-all duration-500 ease-out drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                  />

                  {skills.map((skill, index) => {
                    const { x, y } = getCoordinates(formData.skillMatrix[skill.key] || 0, index);
                    return (
                      <circle
                        key={`point-${skill.key}`}
                        cx={x}
                        cy={y}
                        r={4}
                        fill="#10b981"
                        stroke="#18181b"
                        strokeWidth={2}
                        className="transition-all duration-500 ease-out"
                      />
                    );
                  })}

                  {skills.map((skill, index) => {
                    const { x, y } = getCoordinates(12.5, index);
                    return (
                      <text
                        key={`label-${skill.key}`}
                        x={x}
                        y={y}
                        fill="#a1a1aa"
                        fontSize="10"
                        fontWeight="700"
                        fontFamily="monospace"
                        textAnchor="middle"
                        alignmentBaseline="middle"
                        className="select-none tracking-wide"
                      >
                        {skill.label}
                      </text>
                    );
                  })}
                </svg>
              </div>

              {/* Vector Outputs (Sliders) */}
              <div className="bg-black/40 rounded-3xl border border-green-900/50 p-6 space-y-6 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]">
                <h3 className="text-[11px] font-bold tracking-[0.2em] text-zinc-300 uppercase">Vector Outputs</h3>
                
                <div className="space-y-4">
                  {skills.map(skill => (
                    <div key={skill.key} className="space-y-2 group">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest group-hover:text-emerald-400 transition-colors">
                          {skill.label}
                        </label>
                        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800">
                          {formData.skillMatrix[skill.key]} / 10
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        value={formData.skillMatrix[skill.key]}
                        onChange={(e) => handleSkillChange(skill.key, e.target.value)}
                        className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-4 mt-12 pt-8 border-t border-zinc-800/50 relative z-10">
            <button className="px-6 py-2.5 rounded-xl border border-emerald-500/30 text-emerald-400 font-bold text-sm hover:bg-zinc-800 transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.1)] hover:shadow-[0_0_25px_rgba(16,185,129,0.2)]">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              View Public Profile
            </button>
            <button className="px-7 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] active:scale-[0.98] flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
              Save Calibration
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Profile;