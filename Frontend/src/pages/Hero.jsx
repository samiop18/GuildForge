import { Link } from "react-router-dom"
import { useState, useEffect } from "react"
const Hero = () => {
    const [opened , setOpened] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setOpened(true);
        }, 100);
        return () => clearTimeout(timer);
    }, []);

    const feature1 = [
  {
    id: 1,
    text: "Discover active dev squads aligned with your stack preferences.",
    
  },
  {
    id: 2,
    text: "Match with projects fitting your specific domain interests."
  },
  {
    id: 3,
    text: "Join structural engineering pipelines instantly via secure codes."
  },
  {
    id: 4,
    text: "Filter workspaces by timeline, tags, and architectural complexity."
  }
];
  const feature2 = [
  {
    id: 1,
    text: "Search granular matrix profiles matching exact skill requirements."
  },
  {
    id: 2,
    text: "Identify verified contributors based on historical codebase roles."
  },
  {
    id: 3,
    text: "Filter by university status or active team availability."
  },
  {
    id: 4,
    text: "Balance team dynamics using role-based profile analytics."
  }
];
    
    return (
    <div className="h-screen w-full bg-linear-to-bl from-black via-green-900 to-black flex items-center lg:justify-between justify-center overflow-hidden">
        <div className={`hidden lg:flex rounded-r-4xl w-1/4 h-7/10 bg-linear-to-l from-black to-green-900 border-r-20 border-green-800 transition-all duration-800 ease-in-out ${opened ? "translate-x-0" : "-translate-x-96"} flex items-center justify-center flex-col gap-5`}>
          <h2 className="cursor-pointer text-center text-xl font-bold text-gray-200">Discover Your Next Squad <br/><span className="text-green-600">Forge Elite Artifacts</span></h2>
          <h3 className="cursor-pointer text-center text-sm text-gray-400 w-8/10">Track down and join high-velocity engineering squads matching your stack.</h3>
          <div className="flex flex-wrap items-center justify-center gap-5">
            {feature1.map((e) => (
                <div key={e.id} className={`cursor-pointer h-30 w-30 p-3 rounded-2xl bg-radial from-green-700 to-green-900 flex items-center justify-center text-center text-xs text-gray-200 font-semibold transition-all duration-300 ease-in-out hover:scale-107`}>{e.text}</div>
            ))}
          </div>
        </div>
        <div className="w-2/5 h-full flex flex-col items-center justify-center gap-3">
            <img style={{boxShadow : "0 4px 20px #2a8a20"}} src='guildforge-logo.png' className={`bg-black/10 backdrop-blur-xl lg:h-80 lg:w-80 h-50 w-50 transition-all duration-1000 ease-in-out hover:scale-105 rounded-full ${opened ? "rotate-360" : "rotate-0"}`}/>
            <h1 className={`cursor-pointer text-gray-200 font-extrabold lg:text-5xl text-4xl transition-all duration-1000 ease-in-out ${opened ? "opacity-100" : "opacity-0"}`}>GUILD<span className="text-green-400">FORGE</span></h1>
            <div className="mt-10 flex justify-center items-center gap-5">
                <Link to="/login" className="h-15 lg:w-40 w-35 flex items-center justify-center text-center text-gray-200 bg-linear-to-bl from-green-900 to-black rounded-md py-3 border-x-15 border-green-800 transition-all duration-300 ease-in-out hover:border-x-0 hover:from-black hover:to-green-900 hover:scale-102">Login /<br/>Register</Link>
                <Link to="/" className="h-15 lg:w-40 w-35 flex items-center justify-center text-center text-gray-200 bg-linear-to-br from-green-900 to-black rounded-md py-3 border-x-15 border-green-800 transition-all duration-300 ease-in-out hover:border-x-0 hover:from-black hover:to-green-900 hover:scale-102">Check out <br/>guild matrix</Link>
            </div>
        </div>
        <div className={`hidden lg:flex transition-all duration-800 ease-in-out ${opened ? "translate-x-0" : "translate-x-96"} rounded-l-4xl w-1/4 h-7/10 bg-linear-to-r from-black to-green-900 border-l-20 border-green-800 flex items-center justify-center flex-col gap-5`}>
          <h2 className="cursor-pointer text-center text-xl font-bold text-gray-200">Engineered Matching <br/><span className="text-green-600">Driven by Role Metrics</span></h2>
          <h3 className="cursor-pointer text-center text-sm text-gray-400 w-8/10">Assemble balanced cross-functional guilds using verified skills and developer roles.</h3>
          <div className="flex flex-wrap items-center justify-center gap-5">
            {feature2.map((e) => (
                <div key={e.id} className={`cursor-pointer h-30 w-30 p-3 rounded-2xl bg-radial from-green-700 to-green-900 flex items-center justify-center text-center text-xs text-gray-200 font-semibold transition-all duration-300 ease-in-out hover:scale-107`}>{e.text}</div>
            ))}
          </div>
        </div>
    </div>
  )
}

export default Hero