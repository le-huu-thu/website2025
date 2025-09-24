import React, { useState, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";
import "./Gemini_AI.css";

const Gemini_AI = () => {
  // State để lưu trữ kết quả, lỗi, prompt và trạng thái loading
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!inputText.trim()) return; // Nếu prompt rỗng, không gọi API

    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const ai = new GoogleGenAI({
        apiKey: "AIzaSyDeIBsczMRpECqTPGY0YL_nF6a3b976lyc", // 👈 Thay bằng API Key thật
      });

      const result = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: inputText, // dùng trực tiếp inputText
      });

      setResponse(result); // result là object từ API
    } catch (err) {
      console.error(err);
      setError(err.message || "Lỗi khi gọi API");
    } finally {
      setLoading(false);
    }
  };

  // Hiệu ứng mờ dần khi scroll
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    const handleScroll = () => {
      const container = document.querySelector(".gemini-container");
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Tính opacity dựa vào vị trí container so với viewport
      let newOpacity = 0;
      const startFade = windowHeight * 0.2; // bắt đầu fade khi container chạm 20% màn hình
      const endFade = windowHeight * 0.8;   // fade hết khi container chạm 80% màn hình

      if (rect.top < endFade && rect.bottom > startFade) {
        const visibleHeight = Math.min(rect.bottom, endFade) - Math.max(rect.top, startFade);
        newOpacity = visibleHeight / (endFade - startFade);
      }

      setOpacity(Math.min(Math.max(newOpacity, 0), 1));
    };

    handleScroll(); // tính opacity ban đầu
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);


  return (
    <div
      className="gemini-container"   // container mới
      style={{ opacity, transition: "opacity 0.2s ease-out" }}
    >
      <div className="gemini-ai">
        <h1>Gemini AI</h1>

        <div className="gemini-input">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Nhập prompt..."
          />
          <button onClick={handleGenerate} disabled={loading}>
            {loading ? "Đang tạo..." : "Tạo nội dung"}
          </button>
        </div>

        {error && <p style={{ color: "red" }}>Lỗi: {error}</p>}

        {response && (
          <p style={{ whiteSpace: "pre-wrap" }}>
            Response: {response.text}
          </p>
        )}
      </div>
    </div>
  );

};
export default Gemini_AI;