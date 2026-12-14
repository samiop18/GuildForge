import React from 'react';
import { Activity, Users, Shield, Zap, Sparkles, Code, Cpu, Globe, ArrowRight, UserPlus } from 'lucide-react';

const Dashboard = () => {
  return (
    <div className="relative h-screen w-full bg-black text-white p-8 font-sans overflow-y-auto transition-all duration-500 ease-in-out">
      <div className="max-w-7xl mx-auto space-y-8 pb-10">
        
        {/* Hero Greeting Banner */}
        <div className="relative overflow-hidden bg-linear-to-tr from-zinc-950 to-green-800 border border-emerald-500/30 backdrop-blur-md rounded-3xl p-8 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-emerald-500/20 blur-3xl rounded-full pointer-events-none"></div>
          <div className="relative z-10">
            <h1 className="text-4xl font-extrabold mb-2 lg:ml-0 ml-5 tracking-tight">
              Hey! Samitesh 
            </h1>
            <p className="text-green-200 lg:text-md text-sm flex items-center gap-2">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              Guild matrix synchronized. The engine detected 12 optimized developer squads aligned with your profile. Review recommendations and forge your next deployment.
            </p>
          </div>
        </div>

        {/* Top Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Synergy Score */}
          <div style={{boxShadow : "inset 0 0 12px rgba(0,216,151,0.6)"}} className="group bg-radial from-zinc-950 to-zinc-950 hover:to-green-950 border border-emerald-500/20 backdrop-blur-md rounded-2xl p-6 hover:border-emerald-500/50 transition-all duration-300 flex items-center justify-between">
            <div>
              <p className="text-zinc-400 text-sm font-medium mb-1">Your Synergy</p>
              <h2 className="text-3xl font-bold text-white flex items-center gap-2">
                94% <Zap className="w-6 h-6 text-emerald-500" />
              </h2>
            </div>
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path className="text-zinc-800" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                <path className="text-emerald-500 animate-dash" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="94, 100" />
              </svg>
            </div>
          </div>

          {/* Active Users */}
          <div style={{boxShadow : "inset 0 0 12px rgba(0,216,151,0.6)"}} className="group bg-radial from-zinc-950 to-zinc-950 hover:to-green-950 border border-emerald-500/20 backdrop-blur-md rounded-2xl p-6 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300 flex items-center justify-between">
            <div>
              <p className="text-zinc-400 text-sm font-medium mb-1">Users Active</p>
              <h2 className="text-3xl font-bold text-white">1,240</h2>
            </div>
            <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
              <Users className="w-8 h-8 text-emerald-400" />
            </div>
          </div>

          {/* Teams Online */}
          <div style={{boxShadow : "inset 0 0 12px rgba(0,216,151,0.6)"}} className="group bg-radial from-zinc-950 to-green-900 from-zinc-950 to-zinc-950 hover:to-green-950 border border-emerald-500/20 backdrop-blur-md rounded-2xl p-6 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300 flex flex-col justify-center">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-zinc-400 text-sm font-medium mb-1">Teams Online</p>
                <h2 className="text-3xl font-bold text-white">38</h2>
              </div>
              <Shield className="w-8 h-8 text-emerald-500/50" />
            </div>
            <div className="flex gap-2">
              <span className="text-[10px] uppercase font-bold bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded-md border border-emerald-500/20">Recruiting</span>
              <span className="text-[10px] uppercase font-bold bg-zinc-800 text-zinc-300 px-2 py-1 rounded-md">In-match</span>
            </div>
          </div>
        </div>

        {/* Middle Discovery & Event Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          
          {/* Upcoming Hackathons */}
          <div className="group bg-linear-to-tl from-zinc-950 to-green-900 border border-emerald-500/20 backdrop-blur-md rounded-2xl p-5 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-semibold text-white">Upcoming Hackathons</h3>
            </div>
            
            <div className="flex-1 bg-zinc-950/50 rounded-xl p-4 border border-zinc-800 mb-4 flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-emerald-400">Smart India Hackathon</h4>
                <span className="bg-zinc-800 text-xs px-2 py-1 rounded text-zinc-300">Global</span>
              </div>
              <p className="text-zinc-400 text-sm mb-4">Build AI solutions for civic tech challenges.</p>
              
              <div className="grid grid-cols-2 gap-2 mb-4 mt-auto">
                <div className="bg-zinc-900 rounded p-2 text-center border border-zinc-800">
                  <p className="text-[10px] text-zinc-500 uppercase">Prize Pool</p>
                  <p className="font-bold text-sm text-emerald-400">$100,000</p>
                </div>
                <div className="bg-zinc-900 rounded p-2 text-center border border-zinc-800">
                  <p className="text-[10px] text-zinc-500 uppercase">Starts In</p>
                  <p className="font-bold text-sm text-white">12d : 14h</p>
                </div>
              </div>
            </div>
            <button className="w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold py-3 rounded-xl transition-colors flex items-center justify-center gap-2">
              Form Squad <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Exploring Trending Teams */}
          <div className="group bg-linear-to-tl from-zinc-950 to-green-900 border border-emerald-500/20 backdrop-blur-md rounded-2xl p-5 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300">
            <div className="flex items-center gap-2 mb-4">
              <Cpu className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-semibold text-white">Trending Teams</h3>
            </div>
            
            <div className="space-y-3">
              {[
                { name: 'NeuralKnights', stack: ['React', 'Python', 'Gemini AI'], capacity: '3/4' },
                { name: 'ByteCrafters', stack: ['Next.js', 'Solidity', 'Go'], capacity: '2/5' },
                { name: 'DataDemons', stack: ['TensorFlow', 'FastAPI'], capacity: '4/5' }
              ].map((team, i) => (
                <div key={i} className="bg-zinc-950/50 rounded-xl p-3 border border-zinc-800 flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-white text-sm">{team.name}</h4>
                    <span className="text-xs bg-zinc-800 px-2 py-0.5 rounded text-zinc-400">{team.capacity} Members</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {team.stack.map(tech => (
                      <span key={tech} className="text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/30 text-emerald-400 bg-emerald-500/5">
                        {tech}
                      </span>
                    ))}
                  </div>
                  <button className="mt-2 text-xs w-full border border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10 py-1.5 rounded-lg transition-colors cursor-pointer">
                    Request Join
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Exploring Trending Individuals */}
          <div className="group bg-linear-to-tl from-zinc-950 to-green-900 border border-emerald-500/20 backdrop-blur-md rounded-2xl p-5 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300">
            <div className="flex items-center gap-2 mb-4">
              <Code className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-semibold text-white">Top Developer Matches</h3>
            </div>
            
            <div className="grid grid-cols-1 gap-3">
              {[
                { name: 'Alex K.', role: 'Full-Stack Lead', uni: 'MIT', match: 98 },
                { name: 'Sarah J.', role: 'AIML Architect', uni: 'Stanford', match: 94 },
                { name: 'Ryan M.', role: 'UI/UX Wizard', uni: 'CMU', match: 91 }
              ].map((dev, i) => (
                <div key={i} className="bg-zinc-950/50 rounded-xl p-3 border border-zinc-800 flex items-center justify-between group/dev">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 font-bold">
                      {dev.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm">{dev.name}</h4>
                      <p className="text-[10px] text-zinc-400">{dev.role} • {dev.uni}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-xs font-bold text-emerald-400">{dev.match}% Match</span>
                    <button className="text-zinc-400 hover:text-emerald-400 transition-colors cursor-pointer" title="Invite to Guild">
                      <UserPlus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Additional Power Features */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* AI Roadmap Generator */}
          <div className="lg:col-span-2 group bg-zinc-900/60 border border-emerald-500/20 backdrop-blur-md rounded-2xl p-6 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-semibold text-white">Neural Engine Workspace</h3>
            </div>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Ask Gemini AI to draft a project roadmap..."
                className="w-full bg-zinc-950 border border-zinc-700 text-white rounded-xl py-4 pl-5 pr-12 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
              />
              <button className="absolute right-3 top-1/2 -translate-y-1/2 bg-emerald-500/10 hover:bg-emerald-500/20 p-2 rounded-lg text-emerald-400 transition-colors cursor-pointer">
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Live Activity Stream */}
          <div className="group bg-zinc-900/60 border border-emerald-500/20 backdrop-blur-md rounded-2xl p-6 hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 transition-all duration-300">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-semibold text-white">Live Activity Feed</h3>
            </div>
            <div className="space-y-4">
              {[
                { time: '2m ago', text: 'Team CyberForge filled their UI/UX slot' },
                { time: '15m ago', text: 'Alex K. launched a new Web3 protocol' },
                { time: '1h ago', text: 'Global Game Jam registration opened' }
              ].map((activity, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-2 h-2 mt-1.5 rounded-full bg-emerald-500 shrink-0"></div>
                  <div>
                    <p className="text-sm text-zinc-300">{activity.text}</p>
                    <span className="text-[10px] text-zinc-500">{activity.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
