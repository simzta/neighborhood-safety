import React, { useState, useEffect, useRef } from "react";
import { Button, Input, InputRef } from "antd";
import { useRouter } from "next/navigation";

const suggestions = [
  "all geographies",
  "census tract",
  "county",
  "dashboard",
  "early development",
  "external",
  "fact sheet",
  "housing",
  "internal",
  "mapping tool",
  "maternal health",
  "monthly",
  "neighborhood",
  "not updated",
  "organizational",
  "private",
  "public safety",
  "quarterly",
  "safety",
  "school campus",
  "social capital",
  "utility tool",
  "web report",
  "weekly",
  "well-resourced neighborhoods",
  "yearly",
  "zip code",
];

const SearchBar: React.FC<{ onSearch: (value: string) => void }> = ({
  onSearch,
}) => {
  const [currentText, setCurrentText] = useState("");
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1); // Track the active suggestion
  const [charIndex, setCharIndex] = useState(0); // For typing animation
  const [isDeleting, setIsDeleting] = useState(false); // For typing animation
  const [isAnimationActive, setIsAnimationActive] = useState(true); // Controls the animation state
  const [currentSuggestionIndex, setCurrentSuggestionIndex] = useState(0); // Cycling suggestions for typing animation
  const [isUserInteracting, setIsUserInteracting] = useState(false); // Detects user interaction

  const inputRef = useRef<InputRef>(null);
  const suggestionRefs = useRef<(HTMLDivElement | null)[]>([]); // Store refs for each suggestion item
  const dropdownRef = useRef<HTMLDivElement>(null); // Ref for the dropdown
  const router = useRouter();

  // Typing animation effect
  useEffect(() => {
    if (isAnimationActive && !isUserInteracting) {
      const currentSuggestion = suggestions[currentSuggestionIndex];

      if (!isDeleting && charIndex < currentSuggestion.length) {
        setTimeout(() => {
          setCurrentText(currentSuggestion.slice(0, charIndex + 1));
          setCharIndex((prevCharIndex) => prevCharIndex + 1);
        }, 150);
      } else if (isDeleting && charIndex > 0) {
        setTimeout(() => {
          setCurrentText((prevText) => prevText.slice(0, -1));
          setCharIndex((prevCharIndex) => prevCharIndex - 1);
        }, 100);
      } else if (charIndex === currentSuggestion.length && !isDeleting) {
        setTimeout(() => setIsDeleting(true), 1000);
      } else if (charIndex === 0 && isDeleting) {
        setIsDeleting(false);
        setCurrentSuggestionIndex(
          (prevIndex) => (prevIndex + 1) % suggestions.length
        );
      }
    }
  }, [
    charIndex,
    isDeleting,
    currentSuggestionIndex,
    isAnimationActive,
    isUserInteracting,
  ]);

  // Filter suggestions based on user input
  useEffect(() => {
    if (currentText && isUserInteracting) {
      const filtered = suggestions.filter((suggestion) =>
        suggestion.toLowerCase().includes(currentText.toLowerCase())
      );
      setFilteredSuggestions(filtered);
      setActiveIndex(-1); // Reset the active index when input changes

      if (
        filtered.length === 1 &&
        filtered[0].toLowerCase() === currentText.toLowerCase()
      ) {
        setFilteredSuggestions([]);
      }
    } else {
      setFilteredSuggestions([]);
    }
  }, [currentText, isUserInteracting]);

  // Close the dropdown when clicking outside the input or dropdown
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentText(e.target.value);
    setIsDeleting(false); // Stop the animation when user starts typing
    setIsAnimationActive(false); // Disable the animation after user interaction
    setIsUserInteracting(true); // Mark that user has started interacting
  };

  const handleSearch = (searchTerm: string) => {
    onSearch(searchTerm);
    setCurrentText(""); // Clear the search bar after a search is triggered
    router.push(`/results?term=${encodeURIComponent(searchTerm)}`);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (activeIndex >= 0 && filteredSuggestions.length > 0) {
        const selectedSuggestion = filteredSuggestions[activeIndex];
        setCurrentText(""); // Clear the search bar after search
        setFilteredSuggestions([]);
        handleSearch(selectedSuggestion); // Search using the selected suggestion
      } else {
        handleSearch(currentText); // Search using the current text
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

  // Focus event handler - reset only if animation is active
  const handleFocus = () => {
    if (isAnimationActive) {
      setCurrentText(""); // Clear the input only if the animation is active
    }
    setIsAnimationActive(false); // Stop animation when user focuses
    setIsUserInteracting(true); // Mark user interaction
    setCharIndex(0); // Reset character index for the typing animation
  };

  // Scroll the active suggestion into view when arrowing up/down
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
        onFocus={handleFocus} // Clear and stop animation when user clicks into the search bar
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
                handleSearch(suggestion); // Search when a suggestion is clicked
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
        style={{ marginLeft: "12px" }}
      >
        Search
      </Button>
    </div>
  );
};

export default SearchBar;

// import React, { useState, useEffect, useRef } from "react";
// import { Button, Input, InputRef } from "antd";
// import { useRouter } from "next/navigation";

// const suggestions = [
//   "all geographies",
//   "census tract",
//   "county",
//   "dashboard",
//   "early development",
//   "external",
//   "fact sheet",
//   "housing",
//   "internal",
//   "mapping tool",
//   "maternal health",
//   "monthly",
//   "neighborhood",
//   "not updated",
//   "organizational",
//   "private",
//   "public safety",
//   "quarterly",
//   "safety",
//   "school campus",
//   "social capital",
//   "utility tool",
//   "web report",
//   "weekly",
//   "well-resourced neighborhoods",
//   "yearly",
//   "zip code",
// ];

// const SearchBar: React.FC<{ onSearch: (value: string) => void }> = ({
//   onSearch,
// }) => {
//   const [currentText, setCurrentText] = useState("");
//   const [suggestionIndex, setSuggestionIndex] = useState(0);
//   const [charIndex, setCharIndex] = useState(0);
//   const [isDeleting, setIsDeleting] = useState(false);
//   const [isFocused, setIsFocused] = useState(false);
//   const inputRef = useRef<InputRef>(null);
//   const router = useRouter();

//   useEffect(() => {
//     if (isFocused || isDeleting) return;

//     const timeout = setTimeout(() => {
//       if (charIndex < suggestions[suggestionIndex].length) {
//         setCurrentText(
//           (prev) => prev + suggestions[suggestionIndex][charIndex]
//         );
//         setCharIndex((prev) => prev + 1);
//       } else {
//         setTimeout(() => {
//           setIsDeleting(true);
//         }, 1000);
//       }
//     }, 150);

//     return () => clearTimeout(timeout);
//   }, [charIndex, isDeleting, suggestionIndex, isFocused]);

//   useEffect(() => {
//     if (!isDeleting || isFocused) return;

//     const timeout = setTimeout(() => {
//       if (charIndex > 0) {
//         setCurrentText((prev) => prev.slice(0, -1));
//         setCharIndex((prev) => prev - 1);
//       } else {
//         setSuggestionIndex((prev) => (prev + 1) % suggestions.length);
//         setIsDeleting(false);
//       }
//     }, 100);

//     return () => clearTimeout(timeout);
//   }, [charIndex, isDeleting, isFocused]);

//   const handleFocus = () => {
//     setIsFocused(true);
//     setCurrentText("");
//     setCharIndex(0);
//   };

//   const handleBlur = () => {
//     setIsFocused(false);
//   };

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setCurrentText(e.target.value);
//     setIsDeleting(false);
//   };

//   const handleSearch = () => {
//     if (currentText) {
//       onSearch(currentText);
//       router.push(`/results?term=${encodeURIComponent(currentText)}`);
//     }
//   };

//   const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === "Enter") {
//       handleSearch();
//     }
//   };

//   return (
//     <div style={{ display: "flex", alignItems: "center" }}>
//       <Input
//         ref={inputRef}
//         style={{ width: "300px" }}
//         placeholder="Search for tags..."
//         value={currentText}
//         onFocus={handleFocus}
//         onBlur={handleBlur}
//         onChange={handleChange}
//         onKeyDown={handleKeyPress}
//       />
//       <Button onClick={handleSearch} style={{ marginLeft: "12px" }}>
//         Search
//       </Button>
//     </div>
//   );
// };

// export default SearchBar;
