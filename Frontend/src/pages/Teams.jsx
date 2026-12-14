import React from 'react';

const Teams = () => {
  // Mock data based on the image
  const createdSquads = [
    {
      id: 1,
      name: 'Alpha Strike',
      role: 'LEAD ARCHITECT',
      university: 'VEER SURENDRA SAI UNIVERSITY OF TECHNOLOGY',
      currentCapacity: 2,
      maxCapacity: 4,
      isPrivate: true,
      lockColor: 'yellow',
    }
  ];

  const joinedSquads = [
    {
      id: 2,
      name: 'Neon Coders',
      role: 'FRONTEND DEV',
      university: 'VEER SURENDRA SAI UNIVERSITY OF TECHNOLOGY',
      currentCapacity: 5,
      maxCapacity: 5,
      isPrivate: true,
      lockColor: 'emerald',
    },
    {
      id: 3,
      name: 'Cyber Knights',
      role: 'BACKEND ENG',
      university: 'VEER SURENDRA SAI UNIVERSITY OF TECHNOLOGY',
      currentCapacity: 2,
      maxCapacity: 3,
      isPrivate: true,
      lockColor: 'yellow',
    }
  ];

  return (
    <div className="min-h-screen bg-linear-to-tr from-black to-green-900 text-zinc-300 p-4 md:p-10 font-sans selection:bg-emerald-500/30">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-zinc-100 to-zinc-500 tracking-tight mb-2">
              My <span className="text-green-600">Squads</span>
            </h1>
            <p className="text-zinc-400 font-medium text-sm">
              Manage your established forces or review the squads you've deployed into.
            </p>
          </div>
          <button className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] active:scale-[0.98] flex items-center justify-center gap-2 w-full md:w-auto">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            CREATE SQUAD
          </button>
        </div>

        {/* Created Squads Section */}
        <div className="space-y-6 relative z-10">
          <h2 className="text-[11px] font-bold tracking-[0.2em] text-emerald-500 uppercase flex items-center gap-2 border-b border-zinc-800/50 pb-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            Forged by you (Created)
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {createdSquads.map(squad => (
              <SquadCard key={squad.id} squad={squad} isOwner={true} />
            ))}
          </div>
        </div>

        {/* Joined Squads Section */}
        <div className="space-y-6 relative z-10">
          <h2 className="text-[11px] font-bold tracking-[0.2em] text-emerald-500 uppercase flex items-center gap-2 border-b border-zinc-800/50 pb-3 pt-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            Joined Forces
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {joinedSquads.map(squad => (
              <SquadCard key={squad.id} squad={squad} isOwner={false} />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

// Extracted SquadCard Component for reuse
const SquadCard = ({ squad, isOwner }) => {
  const fillPercentage = (squad.currentCapacity / squad.maxCapacity) * 100;

  return (
    <div className="bg-green-900/40 border border-green-800/50 rounded-2xl p-6 shadow-[inset_0_2px_15px_rgba(0,0,0,0.5),_0_10px_30px_rgba(0,0,0,0.3)] flex flex-col justify-between space-y-8 group hover:border-emerald-500/50 transition-all duration-300">
      
      {/* Top Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-start gap-4">
          <h3 className="text-[22px] font-extrabold text-zinc-100 group-hover:text-emerald-400 transition-colors leading-tight">{squad.name}</h3>
          
          {/* Lock Icon */}
          <div className={`p-1.5 rounded-lg border ${squad.lockColor === 'yellow' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.2)]' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.2)]'}`}>
             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-[10px] font-bold tracking-[0.2em] text-emerald-500 uppercase">{squad.role}</p>
          <p className="text-[11px] font-semibold text-zinc-400 flex items-start gap-1.5 leading-snug">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 mt-0.5 text-emerald-600 shrink-0"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            {squad.university}
          </p>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="flex items-end justify-between gap-6">
        
        {/* Capacity Bar */}
        <div className="flex-1 space-y-2.5">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Capacity</span>
            <span className="text-[11px] font-bold text-zinc-300 font-mono">{squad.currentCapacity} / {squad.maxCapacity}</span>
          </div>
          <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]">
            <div 
              className="h-full bg-emerald-500 rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(16,185,129,0.8)]"
              style={{ width: `${fillPercentage}%` }}
            ></div>
          </div>
        </div>

        {/* Action Button */}
        <button className="px-5 py-2 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 border border-zinc-700 hover:border-emerald-500/50 text-zinc-200 font-bold text-xs transition-all shadow-[0_4px_10px_rgba(0,0,0,0.3)] active:scale-95">
          {isOwner ? 'Manage' : 'View'}
        </button>

      </div>
    </div>
  );
};

export default Teams;