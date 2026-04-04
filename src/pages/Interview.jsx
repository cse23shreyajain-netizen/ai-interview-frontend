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
  const [loading,       setLoading]       = useState(true)
  const [evaluating,    setEvaluating]    = useState(false)
  const [finished,      setFinished]      = useState(false)
  const [results,       setResults]       = useState([])
  const [totalScore,    setTotalScore]    = useState(null)
  const [error,         setError]         = useState("")
  const [lastFeedback,  setLastFeedback]  = useState(null) // feedback shown during interview

  const timerRef = useRef(null)
  const resultsRef = useRef([]) // always up to date ref for results

  const currentSectionIdx = SECTION_ORDER.indexOf(section)
  const nextSection = SECTION_ORDER[currentSectionIdx + 1] || null

  // ── Start Interview ──────────────────────────────────────────────────────────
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

  // ── Timer ────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (loading || finished || evaluating) return
    timerRef.current = setInterval(() => {
      setTime((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current)
          handleNext(true)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [loading, questionIndex, finished, evaluating])

  // ── Submit Answer ────────────────────────────────────────────────────────────
  const handleNext = async (timedOut = false) => {
    clearInterval(timerRef.current)

    const currentAnswer = timedOut && !answer.trim()
      ? "No answer provided (time ran out)"
      : answer.trim()

    if (!timedOut && currentAnswer.split(" ").length < 5) {
      alert("Please write at least 5 words")
      return
    }

    try {
      setEvaluating(true)
      setError("")

      const res = await axios.post(`${BASE_URL}/api/interview/answer`, {
        sessionId,
        question: questions[questionIndex],
        answer: currentAnswer,
        role,
        section,
      })

      const newResult = {
        question:    questions[questionIndex],
        answer:      currentAnswer,
        score:       res.data.score       || 0,
        feedback:    res.data.feedback    || "No feedback provided",
        idealAnswer: res.data.idealAnswer || "No ideal answer provided",
      }

      // Use ref to avoid stale closure issues
      const updatedResults = [...resultsRef.current, newResult]
      resultsRef.current = updatedResults
      setResults(updatedResults)
      setLastFeedback(newResult)
      setEvaluating(false)

      if (questionIndex + 1 < questions.length) {
        setQuestionIndex((i) => i + 1)
        setAnswer("")
        setTime(60)
        setLastFeedback(null) // clear feedback for next question
      } else {
        // All questions done — calculate score from results
        const avg = Math.round(
          updatedResults.reduce((sum, r) => sum + r.score, 0) / updatedResults.length
        )
        setTotalScore(avg)

        // Also tell backend to mark session complete
        try {
          await axios.post(`${BASE_URL}/api/interview/complete`, { sessionId })
        } catch {}

        setFinished(true)
      }
    } catch (err) {
      setError(err.response?.data?.message || "Evaluation failed. Try again.")
      setEvaluating(false)
    }
  }

  // ── LOADING ──────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="interview-container">
      <h2>⏳ AI is generating your {section} questions...</h2>
      <p style={{ color: "#ccc", marginTop: "10px" }}>Please wait a moment.</p>
    </div>
  )

  // ── ERROR ────────────────────────────────────────────────────────────────────
  if (error && questions.length === 0) return (
    <div className="interview-container">
      <h2>❌ Error</h2>
      <p style={{ color: "#ff6b6b", margin: "16px 0" }}>{error}</p>
      <button onClick={() => navigate("/dashboard")}>← Back to Dashboard</button>
    </div>
  )

  // ── RESULTS PAGE ─────────────────────────────────────────────────────────────
  if (finished) return (
    <div style={{
      width: "100%",
      padding: "40px 20px 100px",
      color: "white",
      textAlign: "center",
    }}>

      <h2 style={{ fontSize: "26px", marginBottom: "8px" }}>
        ✅ {section.toUpperCase()} Round Complete!
      </h2>

      {/* ── Total Score ── */}
      <div style={{
        display: "inline-block",
        background: "rgba(0,0,0,0.4)",
        padding: "12px 40px",
        borderRadius: "12px",
        fontSize: "22px",
        fontWeight: "bold",
        margin: "12px 0 28px",
        color: totalScore >= 80 ? "#00e5a0" : totalScore >= 60 ? "#ffd700" : "#ff6b6b",
      }}>
        Your Score: {totalScore !== null ? `${totalScore}%` : "Calculating..."}
      </div>

      {/* ── Action Buttons ── */}
      <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap", marginBottom: "36px" }}>
        <button
          onClick={() => navigate("/dashboard")}
          style={{ background: "#555", padding: "12px 24px" }}
        >
          ← Back to Dashboard
        </button>
        {nextSection && (
          <button
            onClick={() => navigate("/interview", { state: { section: nextSection } })}
            style={{ background: "#007bff", padding: "12px 24px" }}
          >
            Start {nextSection.charAt(0).toUpperCase() + nextSection.slice(1)} Round →
          </button>
        )}
      </div>

      {/* ── Results List ── */}
      <div style={{ maxWidth: "750px", margin: "0 auto", textAlign: "left" }}>
        <h3 style={{ marginBottom: "16px", textAlign: "center", color: "#ccc" }}>
          📋 Detailed Feedback
        </h3>

        {results.map((r, i) => (
          <div key={i} style={{
            background: "rgba(0,0,0,0.4)",
            borderRadius: "12px",
            padding: "20px",
            marginBottom: "16px",
            lineHeight: "1.7",
          }}>
            {/* Question */}
            <p style={{ marginBottom: "8px" }}>
              <strong style={{ color: "#4da6ff" }}>Q{i + 1}:</strong> {r.question}
            </p>

            {/* Your Answer */}
            <p style={{ marginBottom: "8px", color: "#ddd" }}>
              <strong>Your Answer:</strong> {r.answer}
            </p>

            {/* Score */}
            <p style={{
              marginBottom: "8px",
              color: r.score >= 80 ? "#00e5a0" : r.score >= 60 ? "#ffd700" : "#ff6b6b",
              fontWeight: "bold",
            }}>
              Score: {r.score}/100
            </p>

            {/* AI Feedback */}
            <p style={{ marginBottom: "10px" }}>
              <strong style={{ color: "#ffd700" }}>AI Feedback:</strong> {r.feedback}
            </p>

            {/* Ideal Answer */}
            <div style={{
              background: "rgba(0,200,100,0.1)",
              borderLeft: "3px solid #00e5a0",
              padding: "10px 14px",
              borderRadius: "6px",
            }}>
              <strong style={{ color: "#00e5a0" }}>Ideal Answer:</strong> {r.idealAnswer}
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  // ── ACTIVE INTERVIEW ─────────────────────────────────────────────────────────
  return (
    <div className="interview-container">

      {/* ── Question Counter ── */}
      <p style={{ color: "#ccc", marginBottom: "6px", fontSize: "14px" }}>
        Question {questionIndex + 1} of {questions.length}
      </p>

      {/* ── Progress Bar ── */}
      <div style={{
        background: "rgba(255,255,255,0.2)",
        borderRadius: "8px",
        height: "6px",
        marginBottom: "16px",
      }}>
        <div style={{
          background: "#4da6ff",
          width: `${((questionIndex) / questions.length) * 100}%`,
          height: "100%",
          borderRadius: "8px",
          transition: "width 0.3s",
        }} />
      </div>

      <h2>{section.toUpperCase()} ROUND</h2>

      {/* ── Question ── */}
      <h3 style={{ margin: "16px 0" }}>{questions[questionIndex]}</h3>

      {/* ── Timer ── */}
      <p style={{
        color: time <= 15 ? "#ff6b6b" : "#ffd700",
        fontWeight: "bold",
        fontSize: "16px",
        marginBottom: "10px",
      }}>
        ⏱ Time Left: {time}s
      </p>

      {/* ── Answer Box ── */}
      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="Write your answer here... (minimum 5 words)"
        rows={5}
        disabled={evaluating}
      />

      {error && (
        <p style={{ color: "#ff6b6b", marginTop: "8px" }}>{error}</p>
      )}

      {/* ── Submit Button ── */}
      <button
        onClick={() => handleNext(false)}
        disabled={evaluating}
        style={{ marginTop: "12px", opacity: evaluating ? 0.6 : 1 }}
      >
        {evaluating
          ? "⏳ AI is evaluating..."
          : questionIndex + 1 < questions.length
          ? "Next Question →"
          : "Finish Interview ✓"}
      </button>

      {/* ── Last Answer Feedback (shown between questions) ── */}
      {lastFeedback && (
        <div style={{
          marginTop: "20px",
          background: "rgba(0,0,0,0.4)",
          borderRadius: "10px",
          padding: "16px",
          textAlign: "left",
          lineHeight: "1.7",
        }}>
          <p style={{ fontWeight: "bold", marginBottom: "8px", color: "#4da6ff" }}>
            Last Answer Result:
          </p>
          <p style={{ color: lastFeedback.score >= 60 ? "#00e5a0" : "#ff6b6b", fontWeight: "bold" }}>
            Score: {lastFeedback.score}/100
          </p>
          <p style={{ marginTop: "6px" }}>
            <strong style={{ color: "#ffd700" }}>Feedback:</strong> {lastFeedback.feedback}
          </p>
          <p style={{
            marginTop: "8px",
            background: "rgba(0,200,100,0.1)",
            borderLeft: "3px solid #00e5a0",
            padding: "8px 12px",
            borderRadius: "4px",
          }}>
            <strong style={{ color: "#00e5a0" }}>Ideal Answer:</strong> {lastFeedback.idealAnswer}
          </p>
        </div>
      )}

    </div>
  )
}

export default Interview