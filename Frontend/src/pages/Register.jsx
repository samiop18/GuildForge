import { Link } from "react-router-dom";
import Loader1 from "../components/Loader1";
import axios from "axios";
import { useState } from "react";
import {useNavigate} from "react-router-dom";
const Register = () => {
  const navigate =  useNavigate();
  const [Name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [gender, setGender] = useState("");
  const [password, setPassword] = useState("");
  async function submitHandler(e) {
    e.preventDefault();
    const newName = e.target.firstname.value + " " + e.target.lastname.value;
    const newEmail = e.target.email.value;
    const newGender = e.target.gender.value;
    const newPassword = e.target.password.value;
    setName(newName);
    setEmail(newEmail);
    setGender(newGender);
    setPassword(newPassword);


    axios.post("http://localhost:3000/api/auth/register", {
      name: newName,
      email: newEmail,
      gender: newGender,
      password: newPassword
    })
    .then(res => {
      navigate('/complete-profile');
      console.log(`${newName} Registered successfully`, res.data);
    })
    .catch(err => {
      console.log(`Error: `, err);
    });
    
    e.target.reset();
  }
  return (
    <div className="h-screen w-full flex items-center justify-center bg-linear-to-tr from-black to-green-900">
      <div style={{ boxShadow: "0 4px 18px #12752c" }} className="lg:h-150 lg:w-300 h-130 w-80 bg-linear-to-l lg:from-green-950 lg:via-black lg:to-green-950 from-black to-green-900 rounded-3xl flex flex-col items-center justify-center gap-5">
        <div className="w-full h-20 flex items-center justify-center gap-2">
          <img src="guildforge-logo.png" className="lg:h-13 lg:w-13 h-8 w-8 rounded-full"></img>
          <h1 className="lg:text-4xl text-2xl uppercase font-extrabold text-gray-300">GUILD<span className="text-green-600">FORGE</span></h1>

        </div>
        <div className="h-4/5 w-full flex items-center justify-center">
          <div className="h-full lg:w-1/2 w-full flex flex-col items-center justify-center lg:gap-3 gap-2">
            <h1 className="lg:text-3xl text-xl font-extrabold text-gray-300">Register<span className="text-green-600"> here</span></h1>
            <form
              onSubmit={(e) => {
                submitHandler(e);
              }}
              className="h-4/5 lg:w-9/10 w-full flex flex-col items-center justify-center gap-6">
              <div className="h-12 lg:w-8/10 w-19/20 flex items-center justify-between">
                <input style={{ boxShadow: "inset 0 3px 17px black" }} type="text" name="firstname" placeholder="Fist Name" className="lg:h-12 h-10 lg:w-9/20 w-19/40 rounded-lg bg-green-900 to-black px-6 py-2 lg:text-lg text-sm text-gray-200 outline-none border-3 border-green-800"></input>
                <input style={{ boxShadow: "inset 0 3px 17px black" }} type="text" name="lastname" placeholder="Last Name" className="lg:h-12 h-10 lg:w-9/20 w-19/40 rounded-lg bg-green-900 to-black px-6 py-2 lg:text-lg text-sm text-gray-200 outline-none border-3 border-green-800"></input>
              </div>
              <input style={{ boxShadow: "inset 0 3px 17px black" }} type="text" name="email" placeholder="Enter Email" className="lg:h-12 h-10 lg:w-8/10 w-19/20 rounded-xl bg-green-900 to-black px-6 py-2 lg:text-lg text-sm text-gray-200 outline-none border-3 border-green-800"></input>
              <select style={{
                boxShadow: "inset 0 3px 17px black",
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M5 7l5 5 5-5'/%3e%3c/svg%3e")`,
                backgroundPosition: "right 1.2rem center",
                backgroundRepeat: "no-repeat",
                backgroundSize: "1.5em 1.5em"
              }} name="gender" className="appearance-none lg:h-12 h-10 lg:w-8/10 w-19/20 rounded-xl bg-green-900 to-black pl-6 pr-12 py-2 lg:text-lg text-sm text-gray-200 outline-none border-3 border-green-800 focus:ring-green-700">
                <option value="" disabled selected className="bg-green-950 focus:bg-green-950">Enter gender</option>
                <option value="male" className="bg-green-950 focus:bg-green-950">Male</option>
                <option value="female" className="bg-green-950 focus:bg-green-950">Female</option>
                <option value="others" className="bg-green-950 focus:bg-green-950">Others</option>
              </select>
              <input style={{ boxShadow: "inset 0 3px 17px black" }} type="password" name="password" placeholder="Enter Password" className="lg:h-12 h-10 lg:w-8/10 w-19/20 rounded-lg bg-green-900 to-black px-6 py-2 lg:text-lg text-sm text-gray-200 outline-none border-3 border-green-800"></input>
              <button type="submit" className="lg:h-13 h-11 text-lg lg:w-8/10 w-35 flex items-center justify-center text-center text-gray-200 bg-green-700 rounded-lg py-3 transition-all duration-300 ease-in-out border-3 border-transparent hover:scale-102 hover:bg-black hover:border-green-700">Register</button>
            </form>
            <h1 className="-translate-y-2 lg:text-lg text-sm text-gray-200">Already registered? <Link to="/login" className="text-green-600 font-bold transition-all duration-200 ease-in-out hover:text-green-400 ">Login here</Link></h1>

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

export default Register