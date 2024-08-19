import React, { useState, useEffect, useRef } from "react";
import { Input, InputRef } from "antd";

const suggestions = [
  "all geographies",
  "benefits delivery",
  "census tracts",
  "counties",
  "early development",
  "housing",
  "mapping tools",
  "maternal health",
  "neighborhoods",
  "public safety",
  "schools",
  "social capital",
  "web reports",
];

const SearchBar: React.FC = () => {
  const [currentText, setCurrentText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const inputRef = useRef<InputRef>(null);

  useEffect(() => {
    if (!isTyping) return;

    const timeout = setTimeout(() => {
      if (charIndex < suggestions[suggestionIndex].length) {
        setCurrentText(
          (prev) => prev + suggestions[suggestionIndex][charIndex]
        );
        setCharIndex((prev) => prev + 1);
      } else {
        setIsTyping(false);
      }
    }, 150);

    return () => clearTimeout(timeout);
  }, [charIndex, isTyping, suggestionIndex]);

  useEffect(() => {
    if (isTyping || document.activeElement === inputRef.current?.input) return;

    const timeout = setTimeout(() => {
      if (charIndex > 0) {
        setCurrentText((prev) => prev.slice(0, -1));
        setCharIndex((prev) => prev - 1);
      } else {
        setSuggestionIndex((prev) => (prev + 1) % suggestions.length);
        setIsTyping(true);
      }
    }, 100);

    return () => clearTimeout(timeout);
  }, [charIndex, isTyping]);

  const handleFocus = () => {
    setCurrentText("");
    setIsTyping(false);
    setCharIndex(0);
  };

  return (
    <div style={{ textAlign: "center", margin: "16px 0" }}>
      <p
        style={{
          fontSize: "18px",
          textShadow: "1px 1px 2px rgba(0, 95, 115, 0.5)",
        }}
      >
        I am looking for tools related to{" "}
        <Input
          ref={inputRef}
          style={{ width: "300px" }}
          placeholder=""
          value={currentText}
          onFocus={handleFocus}
        />
      </p>
    </div>
  );
};

export default SearchBar;
