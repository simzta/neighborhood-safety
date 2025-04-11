import React, { useState, useEffect, useRef } from "react";
import { Button, Input, InputRef, Dropdown } from "antd";
import { RightOutlined } from "@ant-design/icons";
import dataTools from "../../data/tools_test.json";
import styles from "../styles/SearchBar.module.css";
import { topicsDict } from "src/utils/translations";
import { useRouter } from "next/navigation";

const SearchBar: React.FC<{
  onSearch: (results: any[]) => void;
  onAdvancedSearch: () => void;
}> = ({ onSearch, onAdvancedSearch }) => {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [currentText, setCurrentText] = useState("");
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAnimationActive, setIsAnimationActive] = useState(true);
  const [currentSuggestionIndex, setCurrentSuggestionIndex] = useState(0);
  const [isUserInteracting, setIsUserInteracting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const inputRef = useRef<InputRef>(null);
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

  const performSemanticSearch = async (searchText: string) => {
    try {
      const response = await fetch("/api/semantic-search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          searchText,
          threshold: 0.3,
        }),
      });

      if (!response.ok) throw new Error("Search failed");
      const data = await response.json();
      console.log("API Response data:", data);
      return data.results || [];
    } catch (error) {
      console.error("Semantic search error:", error);
      return dataTools.filter(
        (tool: any) =>
          tool.name.toLowerCase().includes(searchText.toLowerCase()) ||
          tool.buckets.topic.some((topic: string) =>
            topic.toLowerCase().includes(searchText.toLowerCase())
          )
      );
    }
  };

  const handleSearch = async (searchTerm: string) => {
    if (searchTerm) {
      setIsSearching(true);
      try {
        const results = await performSemanticSearch(searchTerm);
        onSearch(results);
      } catch (error) {
        console.error("Search failed:", error);
        onSearch([]);
      } finally {
        setIsSearching(false);
      }
    }
    setCurrentText("");
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch(currentText);
    }
  };

  const handleShowAll = () => {
    router.push("/results?showAll=true");
  };

  const dropdownItems = [
    {
      key: "advanced",
      label: "Advanced Search",
      onClick: onAdvancedSearch,
    },
    {
      key: "showAll",
      label: "Show All Tools",
      onClick: handleShowAll,
    },
  ];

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
      </div>
      <div className={styles.buttonGroup}>
        <Button
          type="primary"
          onClick={() => handleSearch(currentText)}
          className={styles.searchButton}
          loading={isSearching}
          disabled={!currentText.trim()}
        >
          Search
        </Button>
        <Dropdown
          menu={{ items: dropdownItems }}
          placement="bottomRight"
          trigger={["click"]}
          onOpenChange={setDropdownOpen}
        >
          <Button
            type="primary"
            className={`${styles.dropdownButton} ${
              dropdownOpen ? styles.dropdownOpen : ""
            }`}
            icon={<RightOutlined />}
          />
        </Dropdown>
      </div>
    </div>
  );
};

export default SearchBar;
