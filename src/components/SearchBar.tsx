import React, { useState, useEffect, useRef } from "react";
import { Button, Input, InputRef } from "antd";
import dataTools from "../../data/tools_test.json";
import styles from "../styles/SearchBar.module.css";
import { topicsDict } from "src/utils/translations";

const SearchBar: React.FC<{
  onSearch: (value: string) => void;
  onAdvancedSearch: () => void;
}> = ({ onSearch, onAdvancedSearch }) => {
  const [isMobile, setIsMobile] = useState(false);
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
  const animationTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const inputContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const uniqueTopics = Array.from(
      new Set(dataTools.flatMap((tool: any) => tool.buckets.topic))
    ).map((topic) =>
      topicsDict[topic as keyof typeof topicsDict]?.toLowerCase()
    );

    setSuggestions(uniqueTopics.filter(Boolean));
  }, []);

  useEffect(() => {
    if (
      isAnimationActive &&
      !isUserInteracting &&
      suggestions.length > 0 &&
      !isMobile
    ) {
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
    isMobile,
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
        !inputRef.current.input?.contains(event.target as Node)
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

  const setSuggestionRef = (index: number, el: HTMLDivElement | null) => {
    suggestionRefs.current[index] = el;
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
    <div className={styles.searchContainer}>
      <div className={styles.inputContainer} ref={inputContainerRef}>
        <Input
          ref={inputRef}
          className={styles.inputField}
          placeholder={isMobile ? "Search for tool topics..." : ""}
          value={currentText}
          onChange={handleChange}
          onKeyDown={handleKeyPress}
          onFocus={handleFocus}
        />
        {filteredSuggestions.length > 0 && isUserInteracting && (
          <div
            ref={dropdownRef}
            className={styles.dropdown}
            style={{ width: inputRef.current?.input?.offsetWidth || "100%" }}
          >
            {filteredSuggestions.map((suggestion, index) => (
              <div
                key={index}
                ref={(el) => setSuggestionRef(index, el)}
                onClick={() => {
                  setCurrentText("");
                  setFilteredSuggestions([]);
                  inputRef.current?.focus();
                  handleSearch(suggestion);
                }}
                className={`${styles.suggestionItem} ${
                  activeIndex === index ? styles.suggestionItemActive : ""
                }`}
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
      </div>
      <div className={styles.buttonGroup}>
        <Button
          type="primary"
          onClick={() => handleSearch(currentText)}
          className={styles.searchButton}
        >
          Search
        </Button>
        <Button
          type="default"
          onClick={onAdvancedSearch}
          className={styles.advancedSearchButton}
        >
          Advanced Search
        </Button>
      </div>
    </div>
  );
};

export default SearchBar;
