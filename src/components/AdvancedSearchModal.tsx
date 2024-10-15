import React, { useState } from "react";
import { Modal, Select, Checkbox } from "antd";
import { useRouter } from "next/navigation";
import dataTools from "../../data/tools.json";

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

  const toolNames = dataTools.map((tool) => tool.name);
  const uniqueTags = Array.from(
    new Set(dataTools.flatMap((tool) => tool.tags))
  );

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
      visible={isOpen}
      onCancel={onClose}
      onOk={handleSearch}
    >
      <div>
        <h3>Select Tool Names</h3>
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
        <h3>Select Tags</h3>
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
