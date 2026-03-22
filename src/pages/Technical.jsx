import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Technical() {

  const navigate = useNavigate();

  const role = localStorage.getItem("role");

  const questionsByRole = {

    "Frontend Developer": [
      "What is React?",
      "What is Virtual DOM?",
      "Explain useState hook.",
      "What is CSS Flexbox?",
      "Difference between var, let, and const?"
    ],

    "Backend Developer": [
      "What is Node.js?",
      "What is Express.js?",
      "Explain REST API.",
      "What is middleware?",
      "What is JWT authentication?"
    ],

    "Full Stack Developer": [
      "What is MERN stack?",
      "Explain client-server architecture.",
      "What is API?",
      "What is MongoDB?",
      "Difference between frontend and backend?"
    ],

    "Python Developer": [
      "What is Python used for?",
      "Explain list vs tuple.",
      "What is a dictionary in Python?",
      "Explain Python decorators.",
      "What is PIP?"
    ],

    "Cyber Security Engineer": [
      "What is sniffing?",
      "What is SQL Injection?",
      "Explain Cross-Site Scripting (XSS).",
      "What is firewall?",
      "What is ethical hacking?"
    ],

    "Data Scientist": [
      "What is Machine Learning?",
      "What is Pandas?",
      "Explain supervised learning.",
      "What is data preprocessing?",
      "What is a dataset?"
    ]

  };

  const questions = questionsByRole[role] || [];

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answer, setAnswer] = useState("");

  function nextQuestion(){

    if(currentQuestion < questions.length - 1){

      setCurrentQuestion(currentQuestion + 1);
      setAnswer("");

    }else{

      navigate("/result");

    }

  }

  return (

    <div className="interview-page">

      <h1>{role} Interview</h1>

      <h2>{questions[currentQuestion]}</h2>

      <textarea
      placeholder="Type your answer here..."
      value={answer}
      onChange={(e)=>setAnswer(e.target.value)}
      />

      <br/>

      <button onClick={nextQuestion}>
        Next Question
      </button>

    </div>

  );

}

export default Technical;