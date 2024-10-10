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
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const inputRef = useRef<InputRef>(null);

  useEffect(() => {
    if (isDeleting) return;

    const timeout = setTimeout(() => {
      if (charIndex < suggestions[suggestionIndex].length) {
        setCurrentText(
          (prev) => prev + suggestions[suggestionIndex][charIndex]
        );
        setCharIndex((prev) => prev + 1);
      } else {
        setTimeout(() => {
          setIsDeleting(true);
        }, 1000);
      }
    }, 150);

    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, suggestionIndex]);

  useEffect(() => {
    if (!isDeleting) return;

    const timeout = setTimeout(() => {
      if (charIndex > 0) {
        setCurrentText((prev) => prev.slice(0, -1));
        setCharIndex((prev) => prev - 1);
      } else {
        setSuggestionIndex((prev) => (prev + 1) % suggestions.length);
        setIsDeleting(false);
      }
    }, 100);

    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting]);

  const handleFocus = () => {
    setCurrentText("");
    setIsDeleting(false);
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
