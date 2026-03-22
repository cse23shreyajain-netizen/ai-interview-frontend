import { useNavigate } from "react-router-dom"
import { useRef, useState, useEffect } from "react"
import axios from "axios"
import "../App.css"

function Dashboard() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const name     = localStorage.getItem("name")  || "User"
  const email    = localStorage.getItem("email") || ""
  const role     = localStorage.getItem("role")  || "Not selected"
  const userId   = localStorage.getItem("userId")

  const [profileImage, setProfileImage] = useState(
    localStorage.getItem("profileImage") || null
  )
  const [history, setHistory] = useState([])

  // ── Fetch interview history from backend ────────────────────────────────────
  useEffect(() => {
    if (!userId) return
    axios.get(`https://ai-interview-backend-3-snvj.onrender.com/api/interview/history/${userId}`)
      .then(res => setHistory(res.data))
      .catch(err => console.error("History fetch failed:", err))
  }, [userId])

  const handleImageClick = () => fileInputRef.current.click()

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => {
      setProfileImage(reader.result)
      localStorage.setItem("profileImage", reader.result)
    }
    reader.readAsDataURL(file)
  }

  const startRound = (section) => {
    navigate("/interview", { state: { section } })
  }

  const formatDate = (dateStr) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
  }

  return (
    <div className="dashboard-wrapper">
      <div className="dashboard-layout">

        {/* ── LEFT PROFILE SIDEBAR ─────────────────────────────────────────── */}
        <div className="profile-sidebar">

          {/* Profile photo */}
          <div className="profile-image" onClick={handleImageClick}>
            {profileImage ? (
              <img src={profileImage} alt="Profile"
                style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
            ) : (
              <span style={{ fontSize: "32px", color: "white" }}>+</span>
            )}
          </div>
          <input type="file" accept="image/*" ref={fileInputRef}
            style={{ display: "none" }} onChange={handleImageChange} />
          <p style={{ fontSize: "11px", color: "#888", marginTop: "5px" }}>Click to upload photo</p>

          <p className="profile-name">{name}</p>
          <p className="profile-email">{email}</p>
          <p className="role-text">{role}</p>

          {/* ── Interview History ─────────────────────────────────────────── */}
          <div className="history-section">
            <h3>Interview History</h3>

            {history.length === 0 ? (
              <p style={{ color: "#888", fontSize: "13px" }}>
                No interviews taken yet
              </p>
            ) : (
              history.map((session, i) => (
                <div key={i} className="history-item">
                  <div>
                    <span className="h-section">{session.section}</span> Round
                  </div>
                  <div>
                    Score: <span className="h-score">{session.totalScore}%</span>
                  </div>
                  <div className="h-date">{formatDate(session.createdAt)}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── MAIN INTERVIEW SECTION ───────────────────────────────────────── */}
        <div className="interview-section">
          <h1>Start Your Interview</h1>
          <p>Choose a round to begin. Each round has 5 AI-generated questions with a 60s timer.</p>

          <div className="interview-options">
            <button className="interview-card" onClick={() => startRound("technical")}>
              💻 Technical Round
            </button>
            <button className="interview-card" onClick={() => startRound("logical")}>
              🧩 Logical Round
            </button>
            <button className="interview-card" onClick={() => startRound("behavioral")}>
              🤝 Behavioral Round
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Dashboard