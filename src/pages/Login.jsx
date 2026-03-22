import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Login() {

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {

      const response = await fetch(
        "https://ai-interview-backend-3-snvj.onrender.com/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, password })
        }
      );

      const data = await response.json();

      if (response.ok) {

        alert("Login successful");

        // ✅ Save everything frontend needs
        localStorage.setItem("token",  data.token);
        localStorage.setItem("userId", data.user._id);
        localStorage.setItem("name",   data.user.name);
        localStorage.setItem("email",  data.user.email);

        navigate("/select-role");

      } else {

        alert(data.message || "Login failed");

      }

    } catch (error) {

      console.error("Login error:", error);
      alert("Server error");

    }
  };

  return (

    <div className="login-background">

      <div className="login-container">

        <h1>Login</h1>

        <form onSubmit={handleLogin}>

          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Login</button>

        </form>

      </div>

    </div>

  );

}

export default Login;