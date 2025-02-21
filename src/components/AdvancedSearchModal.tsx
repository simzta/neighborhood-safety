import React, { useState, useEffect } from "react";
import { Modal, Select, Checkbox, Button } from "antd";
import { useRouter } from "next/navigation";
import dataTools from "../../data/tools_test.json";
import styles from "../styles/AdvancedSearchModal.module.css";
import { topicsDict } from "../utils/translations";

const { Option } = Select;

const AdvancedSearchModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSearch: (
    selectedNames: string[],
    selectedTags: string[],
    matchAllTags: boolean
  ) => void;
}> = ({ isOpen, onClose, onSearch }) => {
  const [selectedNames, setSelectedNames] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [matchAllTags, setMatchAllTags] = useState<boolean>(false);
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);

  const toolNames = dataTools.map((tool) => tool.name).sort();
  const uniqueTags = Array.from(
    new Set(dataTools.flatMap((tool) => tool.buckets.topic))
  )
    .filter((tag) => tag in topicsDict)
    .map((tag) => ({
      key: tag,
      value: topicsDict[tag as keyof typeof topicsDict],
    }))
    .sort((a, b) => a.value.localeCompare(b.value));

  const handleSearch = () => {
    onSearch(selectedNames, selectedTags, matchAllTags);
    const query = new URLSearchParams({
      names: selectedNames.join(","),
      tags: selectedTags.join(","),
      matchAllTags: matchAllTags.toString(),
    }).toString();
    router.push(`/results?${query}`);
    onClose();
  };

  const handleCustomSearch = () => {
    router.push("/filter");
    onClose();
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsMobile(window.innerWidth <= 768);

      const handleResize = () => {
        setIsMobile(window.innerWidth <= 768);
      };

      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (isOpen) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "unset";
      }

      return () => {
        document.body.style.overflow = "unset";
      };
    }
  }, [isOpen]);

  return (
    <Modal
      className={styles.advancedSearchModal}
      title="Advanced Search"
      open={isOpen}
      onCancel={onClose}
      onOk={handleSearch}
      okText="Search"
      footer={
        <div className={styles.modalFooter}>
          <Button
            key="custom"
            onClick={handleCustomSearch}
            className={styles.buttonCustom}
          >
            Custom Search
          </Button>
          <div>
            <Button
              key="cancel"
              onClick={onClose}
              className={styles.buttonCancel}
            >
              Cancel
            </Button>
            <Button
              key="submit"
              type="primary"
              onClick={handleSearch}
              className={styles.buttonSubmit}
            >
              Search
            </Button>
          </div>
        </div>
      }
    >
      <div className={styles.selectContainer}>
        <h3 className={styles.toolNames}>Tool Names</h3>
        <Select
          mode="multiple"
          style={{ width: "100%" }}
          placeholder="Select tool names"
          onChange={setSelectedNames}
          showSearch={!isMobile}
        >
          {toolNames
            .filter((name) => !selectedNames.includes(name))
            .map((name) => (
              <Option key={name} value={name}>
                {name}
              </Option>
            ))}
        </Select>
      </div>
      <div className={styles.selectContainer}>
        <h3 className={styles.tags}>Topics</h3>
        <Select
          mode="multiple"
          style={{ width: "100%" }}
          placeholder="Select topics"
          onChange={setSelectedTags}
          showSearch={!isMobile}
        >
          {uniqueTags
            .filter(({ key }) => !selectedTags.includes(key))
            .map(({ key, value }) => (
              <Option key={key} value={key}>
                {value}
              </Option>
            ))}
        </Select>
      </div>
      <div className={styles.selectContainer}>
        <Checkbox
          checked={matchAllTags}
          onChange={(e) => setMatchAllTags(e.target.checked)}
        >
          Match all selected tags
        </Checkbox>
      </div>
    </Modal>
  );
};

export default AdvancedSearchModal;
