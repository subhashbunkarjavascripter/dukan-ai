// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";

// const Login = () => {
//   const [username, setUsername] = useState("");
//   const [password, setPassword] = useState("");
//   const { setUser } = useAuth();
//   const nav = useNavigate();

//   const login = async () => {
//     try {
//       const user = await window.api.login({
//         username: username.trim(),
//         password: password.trim(),
//       });

//       console.log("LOGIN SUCCESS:", user);

//       setUser(user);
//       nav("/");
//     } catch (err) {
//       console.error(err);
//        setPassword("");   
//       alert("Invalid username or password");
//     }
//   };

//   return (
//     <div className="h-screen flex items-center justify-center bg-gray-100">
//       <div className="bg-white p-6 rounded shadow w-80 space-y-4">
//         <h2 className="text-xl font-bold text-center">Login</h2>

//         <input
//           className="border p-2 w-full"
//           placeholder="Username"
//           value={username}
//           onChange={(e) => setUsername(e.target.value)}
//         />

//         <input
//           className="border p-2 w-full"
//           type="password"
//           placeholder="Password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//         />

//         <button
//           className="bg-blue-600 text-white w-full py-2 rounded"
//           onClick={login}
//         >
//           Login
//         </button>
//       </div>
//     </div>
//   );
// };

// export default Login;


import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useRef } from "react";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

const usernameRef = useRef(null);
const passwordRef = useRef(null);

  const { setUser } = useAuth();
  const nav = useNavigate();

const login = async () => {
  if (loading) return;

  setLoading(true);
  setError("");

  try {
    const res = await window.api.login({
      username: username.trim(),
      password: password.trim(),
    });

    if (!res.success) {
      setPassword("");
      setError("Invalid username or password");

      // 🔥 focus wapas lao
      setTimeout(() => {
        passwordRef.current?.focus();
      }, 0);

      return;
    }

    setUser(res.user);
    nav("/");
  } catch (err) {
    console.error(err);
    setError("Something went wrong");
  } finally {
    setLoading(false);
  }
};



  return (
    <div className="h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded shadow w-80 space-y-4">
        <h2 className="text-xl font-bold text-center">Login</h2>

       <input
  ref={usernameRef}
  className="border p-2 w-full"
  placeholder="Username"
  value={username}
  onChange={(e) => {
    setUsername(e.target.value);
    setError("");
  }}
/>

<input
  ref={passwordRef}
  className="border p-2 w-full"
  type="password"
  placeholder="Password"
  value={password}
  onChange={(e) => {
    setPassword(e.target.value);
    setError("");
  }}
/>

{error && (
  <p className="text-red-500 text-sm text-center">
    {error}
  </p>
)}

        <button
          className="bg-blue-600 text-white w-full py-2 rounded"
          onClick={login}
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </div>
    </div>
  );
};

export default Login;
