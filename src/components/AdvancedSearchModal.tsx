import React, { useState } from "react";
import { Modal, Select, Checkbox } from "antd";
import { useRouter } from "next/navigation";
import dataTools from "../../data/tools.json";
import styles from "../styles/AdvancedSearchModal.module.css";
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

  const toolNames = dataTools.map((tool) => tool.name).sort();
  const uniqueTags = Array.from(
    new Set(dataTools.flatMap((tool) => tool.tags))
  ).sort();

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

  return (
    <Modal
      title="Advanced Search"
      open={isOpen}
      onCancel={onClose}
      onOk={handleSearch}
      okText="Search"
      okButtonProps={{
        style: {
          backgroundColor: "var(--color-primary)",
          borderColor: "var(--color-primary)",
        },
        onMouseEnter: (e) => {
          e.currentTarget.style.backgroundColor = "var(--color-secondary)";
          e.currentTarget.style.borderColor = "var(--color-secondary)";
          e.currentTarget.style.color = "white";
        },
        onMouseLeave: (e) => {
          e.currentTarget.style.backgroundColor = "var(--color-primary)";
          e.currentTarget.style.borderColor = "var(--color-primary)";
          e.currentTarget.style.color = "";
        },
      }}
      cancelButtonProps={{
        className: styles.customCancelButton,
        onMouseEnter: (e) => {
          e.currentTarget.style.backgroundColor = "var(--color-secondary)";
          e.currentTarget.style.borderColor = "var(--color-secondary)";
          e.currentTarget.style.color = "white";
        },
        onMouseLeave: (e) => {
          e.currentTarget.style.backgroundColor = "white";
          e.currentTarget.style.borderColor = "";
          e.currentTarget.style.color = "";
        },
      }}
    >
      <div>
        <h3>Tool Names</h3>
        <Select
          mode="multiple"
          style={{ width: "100%" }}
          placeholder="Select tool names"
          onChange={setSelectedNames}
        >
          {toolNames.map((name) => (
            <Option key={name} value={name}>
              {name}
            </Option>
          ))}
        </Select>
      </div>
      <div style={{ marginTop: "16px" }}>
        <h3>Tags</h3>
        <Select
          mode="multiple"
          style={{ width: "100%" }}
          placeholder="Select tags"
          onChange={setSelectedTags}
        >
          {uniqueTags.map((tag) => (
            <Option key={tag} value={tag}>
              {tag}
            </Option>
          ))}
        </Select>
      </div>
      <div style={{ marginTop: "16px" }}>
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
