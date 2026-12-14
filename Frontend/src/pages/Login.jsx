import { Link, useNavigate } from "react-router-dom";
import Loader1 from "../components/Loader1";
import axios from "axios";
import { useState } from "react";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  async function submitHandler(e) {
    e.preventDefault();
    
    const newEmail = e.target.email.value;
    const newPassword = e.target.password.value;

    setEmail(newEmail);
    setPassword(newPassword);

    axios.post("http://localhost:3000/api/auth/login", {
      email: newEmail,
      password: newPassword
    })
    .then(res => {
      
      navigate('/dashboard');
      console.log("Logged in successfully", res.data);
    })
    .catch(err => {
      console.log("Error: ", err);
    });

    e.target.reset();
  }
  return (
    <div className="h-screen w-full flex items-center justify-center bg-linear-to-tr from-black to-green-900">
        <div style={{boxShadow : "0 4px 18px #12752c"}} className="lg:h-150 lg:w-300 h-130 w-80 bg-linear-to-l lg:from-green-950 lg:via-black lg:to-green-950 from-black to-green-900 rounded-3xl flex flex-col items-center justify-center gap-5">
          <div className="w-full h-20 flex items-center justify-center gap-2">
            <img src="guildforge-logo.png" className="lg:h-13 lg:w-13 h-8 w-8 rounded-full"></img>
            <h1 className="lg:text-4xl text-2xl uppercase font-extrabold text-gray-300">GUILD<span className="text-green-600">FORGE</span></h1>

          </div>
          <div className="h-4/5 w-full flex items-center justify-center">
            <div className="h-full lg:w-1/2 w-full flex flex-col items-center justify-center lg:gap-3 gap-2">
              <h1 className="lg:text-3xl text-xl font-extrabold text-gray-300">Login<span className="text-green-600"> here</span></h1>
              <form 
                onSubmit={(e)=>{
                  submitHandler(e);
                }}
                className="lg:h-2/3 h-3/4 lg:w-9/10 w-full flex flex-col items-center justify-center lg:gap-10 gap-3">
                <input style={{boxShadow : "inset 0 3px 17px black"}} type="text" name="email" placeholder="Enter Email" className="h-12 w-8/10 rounded-xl bg-green-900 to-black px-6 py-2 text-lg text-gray-200 outline-none border-3 border-green-800"></input>
                <input style={{boxShadow : "inset 0 3px 17px black"}} type="password" name="password" placeholder="Enter Password" className="h-12 w-8/10 rounded-xl bg-green-900 to-black px-6 py-2 text-lg text-gray-200 outline-none border-3 border-green-800"></input>
                <button type="submit" className="lg:h-15 h-12 text-lg lg:w-8/10 w-8/10 flex items-center justify-center text-center text-gray-200 bg-green-700 rounded-xl py-3 transition-all duration-300 ease-in-out border-3 border-transparent hover:scale-102 hover:bg-black hover:border-green-700">Login</button>
                <Link to="/dashboard" className="text-green-600 font-bold transition-all duration-200 ease-in-out hover:text-green-400 ">Forgot password?</Link>
              </form>
              <h1 className="lg:text-lg text-md text-gray-200">Not a member? <Link to="/register" className="text-green-600 font-bold transition-all duration-200 ease-in-out hover:text-green-400 ">Register here</Link></h1>

            </div>
            <div className="hidden lg:flex flex-col h-full w-1/2 border-l-3 border-green-600 relative overflow-hidden items-center justify-center">
                <img src="guildforge-logo.png" className="translate-y-20 h-35 w-35 rounded-full"></img>
                <div className="w-full h-3/4 relative">
                  <Loader1 />
                </div>
            </div>
            
          
            
          </div>
        </div>
    </div>
  )
}

export default Login