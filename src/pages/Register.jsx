import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../App.css";

function Register() {

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);

  const handleRegister = async (e) => {

    e.preventDefault();

    if (!terms) {
      alert("Please accept Terms and Conditions");
      return;
    }

    try {

      const response = await fetch(
         "https://ai-interview-backend-3-snvj.onrender.com/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name,
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (response.ok) {

        alert("Registration successful");
        navigate("/login");

      } else {

        alert(data.message || "Registration failed");

      }

    } catch (error) {

      console.error("Register error:", error);
      alert("Server error");

    }

  };

  return (

    <div className="login-background">

      <div className="login-container">

        <h1>Register</h1>

        <form onSubmit={handleRegister}>

          <input
            type="text"
            placeholder="Enter Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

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

          <div className="terms-box">

            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
            />

            <label>
              I agree to the <span>Terms and Conditions</span> and 
              <span> Privacy Policy</span>. By creating an account,
              I confirm that the information provided is accurate
              and I accept the platform rules.
            </label>

          </div>

          <button type="submit">Register</button>

        </form>

      </div>

    </div>

  );

}

export default Register;