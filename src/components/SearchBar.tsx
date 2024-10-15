import React, { useState, useEffect, useRef } from "react";
import { Button, Input, InputRef } from "antd";
import { useRouter } from "next/navigation";
import dataTools from "../../data/tools.json";

const SearchBar: React.FC<{ onSearch: (value: string) => void }> = ({
  onSearch,
}) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [currentText, setCurrentText] = useState("");
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAnimationActive, setIsAnimationActive] = useState(true);
  const [currentSuggestionIndex, setCurrentSuggestionIndex] = useState(0);
  const [isUserInteracting, setIsUserInteracting] = useState(false);

  const inputRef = useRef<InputRef>(null);
  const suggestionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const uniqueTags = Array.from(
      new Set(dataTools.flatMap((tool: any) => tool.tags))
    ).map((tag) => tag.toLowerCase());
    setSuggestions(uniqueTags);
  }, []);

  useEffect(() => {
    if (isAnimationActive && !isUserInteracting && suggestions.length > 0) {
      const currentSuggestion = suggestions[currentSuggestionIndex];

      if (!isDeleting && charIndex < currentSuggestion.length) {
        animationTimeoutRef.current = setTimeout(() => {
          setCurrentText(currentSuggestion.slice(0, charIndex + 1));
          setCharIndex((prevCharIndex) => prevCharIndex + 1);
        }, 150);
      } else if (isDeleting && charIndex > 0) {
        animationTimeoutRef.current = setTimeout(() => {
          setCurrentText((prevText) => prevText.slice(0, -1));
          setCharIndex((prevCharIndex) => prevCharIndex - 1);
        }, 100);
      } else if (charIndex === currentSuggestion.length && !isDeleting) {
        animationTimeoutRef.current = setTimeout(
          () => setIsDeleting(true),
          1000
        );
      } else if (charIndex === 0 && isDeleting) {
        setIsDeleting(false);
        setCurrentSuggestionIndex(
          (prevIndex) => (prevIndex + 1) % suggestions.length
        );
      }
    }
    return () => {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    };
  }, [
    charIndex,
    isDeleting,
    currentSuggestionIndex,
    isAnimationActive,
    isUserInteracting,
    suggestions,
  ]);

  useEffect(() => {
    if (currentText && isUserInteracting) {
      const filtered = suggestions.filter((suggestion) =>
        suggestion.toLowerCase().includes(currentText.toLowerCase())
      );
      setFilteredSuggestions(filtered);
      setActiveIndex(-1);

      if (
        filtered.length === 1 &&
        filtered[0].toLowerCase() === currentText.toLowerCase()
      ) {
        setFilteredSuggestions([]);
      }
    } else {
      setFilteredSuggestions([]);
    }
  }, [currentText, isUserInteracting, suggestions]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        inputRef.current.input &&
        inputRef.current.input.contains(event.target as Node)
      ) {
        setFilteredSuggestions([]);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleFocus = () => {
    setCurrentText("");
    setIsAnimationActive(false);
    setIsUserInteracting(true);
    setCharIndex(0);
    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentText(e.target.value);
    setIsDeleting(false);
    setIsAnimationActive(false);
    setIsUserInteracting(true);
  };

  const handleSearch = (searchTerm: string) => {
    onSearch(searchTerm);
    setCurrentText("");
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (activeIndex >= 0 && filteredSuggestions.length > 0) {
        const selectedSuggestion = filteredSuggestions[activeIndex];
        setCurrentText("");
        setFilteredSuggestions([]);
        handleSearch(selectedSuggestion);
      } else {
        handleSearch(currentText);
      }
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prevIndex) =>
        prevIndex < filteredSuggestions.length - 1 ? prevIndex + 1 : 0
      );
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prevIndex) =>
        prevIndex > 0 ? prevIndex - 1 : filteredSuggestions.length - 1
      );
    }
  };

  useEffect(() => {
    if (activeIndex >= 0 && suggestionRefs.current[activeIndex]) {
      suggestionRefs.current[activeIndex]?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [activeIndex]);

  return (
    <div
      style={{ position: "relative", display: "flex", alignItems: "center" }}
    >
      <Input
        ref={inputRef}
        style={{ width: "300px" }}
        placeholder="Search for tags..."
        value={currentText}
        onChange={handleChange}
        onKeyDown={handleKeyPress}
        onFocus={handleFocus}
      />
      {filteredSuggestions.length > 0 && isUserInteracting && (
        <div
          ref={dropdownRef}
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            width: "300px",
            backgroundColor: "#fff",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
            zIndex: 1000,
            maxHeight: "150px",
            overflowY: "auto",
            borderRadius: "4px",
          }}
        >
          {filteredSuggestions.map((suggestion, index) => (
            <div
              key={index}
              ref={(el) => {
                suggestionRefs.current[index] = el;
              }}
              onClick={() => {
                setCurrentText("");
                setFilteredSuggestions([]);
                inputRef.current?.focus();
                handleSearch(suggestion);
              }}
              style={{
                padding: "6px 12px",
                cursor: "pointer",
                borderBottom: "1px solid #f0f0f0",
                backgroundColor: activeIndex === index ? "#e6f7ff" : "#fff",
                fontSize: "14px",
                transition: "background-color 0.2s ease",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#f5f5f5")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "#fff")
              }
            >
              {suggestion}
            </div>
          ))}
        </div>
      )}
      <Button
        onClick={() => handleSearch(currentText)}
        style={{
          marginLeft: "12px",
          background: "var(--color-primary)",
          color: "white",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = "var(--color-secondary)";
          e.currentTarget.style.color = "white";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = "var(--color-primary)";
          e.currentTarget.style.color = "white";
        }}
      >
        Search
      </Button>
    </div>
  );
};

export default SearchBar;
