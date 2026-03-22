import { useNavigate } from "react-router-dom";
import "../App.css";

function RoleSelection() {

  const navigate = useNavigate();

  const roles = [
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Python Developer",
    "Cyber Security Engineer",
    "Data Scientist"
  ];

  function chooseRole(role) {

    localStorage.setItem("role", role);

    navigate("/dashboard");

  }

  return (

    <div className="login-background">

      <div className="role-box">

        <h1>Select Your Engineering Role</h1>

        <div className="role-container">

          {roles.map((role, index) => (

            <button
              key={index}
              className="role-card"
              onClick={() => chooseRole(role)}
            >

              {role}

            </button>

          ))}

        </div>

      </div>

    </div>

  );

}

export default RoleSelection;