import { useEffect, useState, useRef } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import axios from "axios"

const BASE_URL = "https://ai-interview-backend-3-snvj.onrender.com"

const SECTION_ORDER = ["technical", "logical", "behavioral"]

function Interview() {
  const location = useLocation()
  const navigate = useNavigate()

  const section = location.state?.section || "technical"
  const userId  = localStorage.getItem("userId")
  const role    = localStorage.getItem("role")

  const [questions,     setQuestions]     = useState([])
  const [sessionId,     setSessionId]     = useState(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [answer,        setAnswer]        = useState("")
  const [time,          setTime]          = useState(60)
  const [feedback,      setFeedback]      = useState("")
  const [loading,       setLoading]       = useState(true)
  const [evaluating,    setEvaluating]    = useState(false)
  const [finished,      setFinished]      = useState(false)
  const [results,       setResults]       = useState([])
  const [totalScore,    setTotalScore]    = useState(null)
  const [error,         setError]         = useState("")

  const timerRef = useRef(null)

  const currentSectionIdx = SECTION_ORDER.indexOf(section)
  const nextSection = SECTION_ORDER[currentSectionIdx + 1] || null

  useEffect(() => { startInterview() }, [])

  const startInterview = async () => {
    try {
      setLoading(true)
      setError("")
      const res = await axios.post(`${BASE_URL}/api/interview/start`, {
        userId, role, section,
      })
      setQuestions(res.data.questions)
      setSessionId(res.data.sessionId)
      setLoading(false)
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load questions.")
      setLoading(false)
    }
  }

  useEffect(() => {
    if (loading || finished || evaluating) return
    timerRef.current = setInterval(() => {
      setTime((t) => {
        if (t <= 1) { clearInterval(timerRef.current); handleNext(true); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [loading, questionIndex, finished, evaluating])

  const handleNext = async (timedOut = false) => {
    clearInterval(timerRef.current)
    const currentAnswer = timedOut && !answer.trim()
      ? "No answer provided (time ran out)" : answer.trim()

    if (!timedOut && currentAnswer.split(" ").length < 5) {
      alert("Please write at least 5 words"); return
    }

    try {
      setEvaluating(true)
      setError("")
      const res = await axios.post(`${BASE_URL}/api/interview/answer`, {
        sessionId, question: questions[questionIndex],
        answer: currentAnswer, role, section,
      })

      const newResult = {
        question: questions[questionIndex], answer: currentAnswer,
        score: res.data.score, feedback: res.data.feedback,
        idealAnswer: res.data.idealAnswer,
      }
      const updatedResults = [...results, newResult]
      setResults(updatedResults)
      setFeedback(res.data.feedback)
      setEvaluating(false)

      if (questionIndex + 1 < questions.length) {
        setQuestionIndex((i) => i + 1); setAnswer(""); setTime(60)
      } else {
        try {
          const cr = await axios.post(`${BASE_URL}/api/interview/complete`, { sessionId })
          setTotalScore(cr.data.totalScore)
        } catch {}
        setFinished(true)
      }
    } catch (err) {
      setError(err.response?.data?.message || "Evaluation failed.")
      setEvaluating(false)
    }
  }

  if (loading) return (
    <div className="interview-container">
      <h2>⏳ AI is generating your {section} questions...</h2>
      <p style={{ color: "#ccc", marginTop: "10px" }}>Please wait a moment.</p>
    </div>
  )

  if (error && questions.length === 0) return (
    <div className="interview-container">
      <h2>❌ Error</h2>
      <p style={{ color: "#ff6b6b", margin: "16px 0" }}>{error}</p>
      <button onClick={() => navigate("/dashboard")}>← Back to Dashboard</button>
    </div>
  )

  if (finished) return (
    <div style={{
      width: "100%",
      padding: "50px 20px 100px",
      color: "white",
      textAlign: "center",
    }}>
      <h2>✅ {section.toUpperCase()} Round Complete!</h2>

      {totalScore !== null && (
        <div style={{ margin: "16px 0 32px", fontSize: "24px" }}>
          Your Score: {totalScore}%
        </div>
      )}

      <button onClick={() => navigate("/dashboard")}>← Back to Dashboard</button>

      {nextSection && (
        <button onClick={() => navigate("/interview", { state: { section: nextSection } })}>
          Start {nextSection} Round →
        </button>
      )}
    </div>
  )

  return (
    <div className="interview-container">
      <h2>{section.toUpperCase()} ROUND</h2>

      <h3>{questions[questionIndex]}</h3>

      <p>⏱ Time Left: {time}s</p>

      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        rows={5}
      />

      <button onClick={() => handleNext(false)}>
        Next →
      </button>

      {feedback && <p>{feedback}</p>}
    </div>
  )
}

export default Interview