"use client";

import React, { useState, useEffect, useMemo } from "react";
import SearchBar from "../components/SearchBar";
import ToolCard from "../components/ToolCard";
import styles from "../styles/Home.module.css";

const Home: React.FC = () => {
  const tools = useMemo(
    () => [
      {
        name: "Benefits Eligibility Batch Screener",
        description:
          "A utility intended to help external partners with access to person level data identify which individuals may qualify for specific benefits within their institution.",
      },
      {
        name: "2024 Bond Package Projects in Infrastructure Deserts",
        description:
          "A web map tracking current projects from the 2024 City of Dallas bond package and reviewing which of them align with the 2022 SMU infrastructure desert analysis.",
      },
      {
        name: "Service Area Generator",
        description:
          "A utility intended to facilitate the definition of specific service areas. Defined areas within this tool will be integrated into future dashboards developed by the Child Poverty Action Lab (CPAL).",
      },
      {
        name: "Child Care Quality Dollars",
        description:
          "A web report summarizing the amounts of child care quality dollars being spent by different child care centers across Dallas County by zip code, intended to help identify where funds are being allocated.",
      },
      {
        name: "WIC Uptake Tool",
        description:
          "The WIC Uptake Tool is a dynamic dashboard designed for power users, offering monthly updates on WIC participation across Dallas County. It provides a deep dive into Local Agency 7 clinics, enabling targeted insights and actions.",
      },
      {
        name: "Urban Blight Tracker",
        description:
          "The Urban Blight Tracker is a web-based tool to view and visualize data on urban blight in Dallas, Texas.",
      },
      {
        name: "Trust Her Clinic Reimbursement",
        description:
          "A password protected dashboard summarizing client appointment access for Trust Her program.",
      },
      {
        name: "Vacant Land Owned by Religious Institutions in Dallas County",
        description:
          "A fact sheet diving into ownership of vacant land by religious institutions across Dallas County.",
      },
    ],
    []
  );

  const [visibleTools, setVisibleTools] = useState(tools.slice(0, 4));
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prevIndex) => (prevIndex + 1) % tools.length);
    }, 8000); // Change tools every 8 seconds
    return () => clearInterval(interval);
  }, [tools.length]);

  useEffect(() => {
    const newVisibleTools = [
      ...tools.slice(activeIndex, activeIndex + 4),
      ...tools.slice(0, Math.max(0, activeIndex + 4 - tools.length)),
    ];
    setVisibleTools(newVisibleTools);
  }, [activeIndex, tools]);

  const handleCardClick = () => {
    window.open(
      "https://childpovertyactionlab.github.io/cpaldirectory/directory.html",
      "_blank"
    );
  };

  return (
    <div
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
    >
      <main
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
          margin: "0 auto",
          padding: "32px 16px",
        }}
      >
        <section style={{ textAlign: "center" }}>
          <h1
            style={{
              fontSize: "36px",
              fontWeight: "bold",
              marginBottom: "16px",
              textShadow: "1px 1px 2px rgba(0, 95, 115, 0.5)",
            }}
          >
            CPAL Directory
          </h1>
          <SearchBar />
          <h2
            style={{
              fontSize: "24px",
              margin: "3rem 0 0 0",
              textShadow: "1px 1px 2px rgba(0, 95, 115, 0.5)",
            }}
          >
            Recently Updated Tools
          </h2>
          <div className="custom-carousel">
            {visibleTools.map((tool, index) => (
              <div
                key={index}
                className="carousel-item active"
                onClick={handleCardClick}
              >
                <ToolCard title={tool.name} description={tool.description} />
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Home;
