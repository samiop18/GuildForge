import React, { useState } from 'react';

const CompleteProfile = () => {
  const [formData, setFormData] = useState({
    university: '',
    githubId: '',
    frontend: 0,
    backend: 0,
    aiml: 0,
    uiux: 0,
    devops: 0,
    vibeCoding: 5,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: ['frontend', 'backend', 'aiml', 'uiux', 'devops', 'vibeCoding'].includes(name)
        ? Number(value)
        : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Form Submitted', formData);
    
  };

  // Radar Chart Configuration
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 50; // padding for labels

  const skills = [
    { key: 'frontend', label: 'Frontend' },
    { key: 'backend', label: 'Backend' },
    { key: 'aiml', label: 'AI/ML' },
    { key: 'uiux', label: 'UI/UX' },
    { key: 'devops', label: 'DevOps' },
    { key: 'vibeCoding', label: 'Vibe Coding' },
  ];

  const getCoordinates = (value, index) => {
    // 6 axes -> 60 degrees apart (Math.PI / 3 radians)
    // - Math.PI / 2 to start at the top
    const angle = (Math.PI / 3) * index - Math.PI / 2;
    const distance = (value / 10) * radius;
    return {
      x: cx + distance * Math.cos(angle),
      y: cy + distance * Math.sin(angle),
    };
  };


  const polygonPoints = skills
    .map((skill, index) => {
      const { x, y } = getCoordinates(formData[skill.key], index);
      return `${x},${y}`;
    })
    .join(' ');

 
  const webLevels = [2, 4, 6, 8, 10];

  return (
    <div className="min-h-screen bg-linear-to-tr from-black to-green-900 flex items-center justify-center p-6 text-zinc-300 font-sans selection:bg-emerald-500/30">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 bg-linear-to-l from-green-950 via-black to-green-950 p-8 rounded-3xl border border-zinc-800/50 shadow-2xl">
        
        {/* Left Side: Form */}
        <div className="flex flex-col justify-center space-y-8">
          <div>
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-zinc-100 to-zinc-500 mb-2">
              Complete Your <span className="text-green-600">Profile</span>
            </h1>
            <p className="text-zinc-500">Define your stats to help us match you with the right squad.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                
                <input
                  type="text"
                  name="university"
                  value={formData.university}
                  onChange={handleChange}
                  placeholder="UNIVERSITY"
                  style={{ boxShadow: "inset 0 3px 17px black" }}
                  className="w-full bg-green-900 border-3 border-green-700 rounded-xl px-4 py-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all placeholder:text-gray-400 placeholder:font-semibold"
                  required
                />
              </div>
              <div className="space-y-2">
                
                <input
                  type="text"
                  name="githubId"
                  value={formData.githubId}
                  onChange={handleChange}
                  style={{ boxShadow: "inset 0 3px 17px black" }}
                  placeholder="GITHUB_USERNAME"
                  className="w-full bg-green-900 border-3 border-green-700 rounded-xl px-4 py-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all placeholder:text-gray-400 placeholder:font-semibold"
                  required
                />
              </div>
            </div>

            <div className="space-y-5 pt-4">
              <h3 className="text-lg font-semibold text-zinc-200 border-b border-zinc-800 pb-2">Skill Matrix</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                {skills.map((skill) => (
                  <div key={skill.key} className="space-y-3 group">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-medium text-zinc-400 group-hover:text-emerald-400 transition-colors">
                        {skill.label}
                      </label>
                      <span className="text-xs font-mono bg-zinc-950 text-emerald-500 px-2 py-1 rounded border border-zinc-800">
                        {formData[skill.key]} / 10
                      </span>
                    </div>
                    <input
                      type="range"
                      name={skill.key}
                      min="0"
                      max="10"
                      value={formData[skill.key]}
                      onChange={handleChange}
                      className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6">
              <button
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3 px-6 rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] active:scale-[0.98]"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>

      
        <div className="flex flex-col items-center justify-center bg-linear-to-tr from-black to-green-950 rounded-3xl p-8 border-l-10 border-green-800 relative overflow-hidden group">
          
         
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none group-hover:bg-emerald-500/10 transition-colors duration-1000"></div>

          <h2 className="text-xl font-semibold text-zinc-300 mb-8 z-10 tracking-widest uppercase text-center w-full">
            Combat Stats
          </h2>
          
          <div className="relative z-10">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="drop-shadow-2xl">
          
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
                const { x, y } = getCoordinates(formData[skill.key], index);
                return (
                  <circle
                    key={`point-${skill.key}`}
                    cx={x}
                    cy={y}
                    r={4}
                    fill="#10b981" // Emerald 500
                    stroke="#18181b" // zinc-900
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
                    fill="#a1a1aa" // zinc-400
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="monospace"
                    textAnchor="middle"
                    alignmentBaseline="middle"
                    className="select-none"
                  >
                    {skill.label}
                  </text>
                );
              })}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompleteProfile;
