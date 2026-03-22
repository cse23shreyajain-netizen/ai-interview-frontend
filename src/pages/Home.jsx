import { useNavigate } from "react-router-dom"
import landing from "../assets/landing.png"

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="landing">
      <img src={landing} alt="AI Interview System" className="landing-img" />

      <button
        className="overlay-btn login-btn"
        onClick={() => navigate("/login")}
        tabIndex="-1"
        aria-label="Login"
      />

      <button
        className="overlay-btn register-btn"
        onClick={() => navigate("/register")}
        tabIndex="-1"
        aria-label="Register"
      />
    </div>
  )
}