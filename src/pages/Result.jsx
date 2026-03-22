import { useNavigate } from "react-router-dom";

function Result() {

  const navigate = useNavigate();

  const score = Math.floor(Math.random() * 100);

  return (
    <div className="result-page">

      <h1>Interview Completed 🎉</h1>

      <h2>Your Score</h2>

      <div className="score">{score} / 100</div>

      <p className="feedback">
        Good attempt! Practice more backend concepts to improve your technical interviews.
      </p>

      <button onClick={() => navigate("/dashboard")}>
        Go to Dashboard
      </button>

    </div>
  );
}

export default Result;