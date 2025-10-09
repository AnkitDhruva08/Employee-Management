
import React from "react";
import Select from "react-select";

import CkEditor from "../editor/CkEditor";
import FileUpload from "../File/FileUpload";
import Input from "../input/Input";
const BugModal = ({
  modalMode,
  showModal,
  formData,
  setFormData,
  projects,
  employees,
  handleSubmit,
  resetForm,
  isReadOnly = false,
}) => {
  if (!showModal) return null;

  const statusOptions = [
    { value: "Open", label: "Open" },
    { value: "In Progress", label: "In Progress" },
    { value: "Blocked", label: "Blocked" },
    { value: "Done", label: "Done" },
  ];

  const priorityOptions = [
    { value: "Low", label: "Low" },
    { value: "Medium", label: "Medium" },
    { value: "High", label: "High" },
    { value: "Critical", label: "Critical" },
  ];

  const RequiredStar = () => <span className="text-red-500 ml-1">*</span>;

  const handleFileChange = (files) => {
    setFormData((prev) => ({
      ...prev,
      bugAttachment: files[0] || null,
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
    <div className="relative w-full max-w-2xl mx-4 bg-white rounded-2xl shadow-xl overflow-hidden">
      <div className="max-h-[90vh] overflow-y-auto p-6 space-y-6">
        <button
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-xl"
          onClick={resetForm}
          aria-label="Close modal"
        >
          ✕
        </button>

        <h2 className="text-2xl font-bold text-gray-800">
          {modalMode === "add"
            ? "Add Bug"
            : modalMode === "edit"
            ? "Edit Bug"
            : "View Bug"}
        </h2>

        {/* Helpers */}
        {(() => {
          const isReadOnly = modalMode === "view";

          return (
            <>
              {/* Title */}
              <Input
                label="Title"
                name="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                readOnly={isReadOnly}
              />

              {/* Project */}
              <div>
                <label className="block font-medium mb-1">
                  Project *
                </label>
                <Select
                  options={projects.map((p) => ({
                    value: p.id,
                    label: p.project_name,
                  }))}
                  value={
                    projects
                      .map((p) => ({
                        value: p.id,
                        label: p.project_name,
                      }))
                      .find((opt) => opt.value === formData.projectId) ||
                    null
                  }
                  onChange={(opt) =>
                    setFormData({
                      ...formData,
                      projectId: opt?.value || "",
                    })
                  }
                  isDisabled={isReadOnly}
                  placeholder="Select Project"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block font-medium mb-1">Status *</label>
                <Select
                  options={statusOptions}
                  value={
                    statusOptions.find(
                      (opt) => opt.value === formData.status
                    ) || null
                  }
                  onChange={(opt) =>
                    setFormData({ ...formData, status: opt?.value || "" })
                  }
                  isDisabled={modalMode === "view"}
                  placeholder="Select Status"
                />
              </div>

              {/* Priority */}
              <div>
                <label className="block font-medium mb-1">
                  Priority *
                </label>
                <Select
                  options={priorityOptions}
                  value={
                    priorityOptions.find(
                      (opt) => opt.value === formData.priority
                    ) || null
                  }
                  onChange={(opt) =>
                    setFormData({
                      ...formData,
                      priority: opt?.value || "",
                    })
                  }
                  isDisabled={isReadOnly}
                  placeholder="Select Priority"
                />
              </div>

              {/* Assigned To */}
              <div>
                <label className="block font-medium mb-1">
                  Assigned To
                </label>
                <Select
                  options={
                    Array.isArray(employees)
                      ? employees.map((emp) => ({
                          value: emp.id,
                          label: emp.username,
                        }))
                      : []
                  }
                  isMulti
                  value={formData.assignedTo}
                  onChange={(selected) =>
                    setFormData({
                      ...formData,
                      assignedTo: selected || [],
                    })
                  }
                  isDisabled={isReadOnly}
                  placeholder="Select Employees"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block font-medium mb-1">
                  Description
                </label>
                <CkEditor
                  value={formData.description}
                  onChange={(data) =>
                    setFormData({ ...formData, description: data })
                  }
                  readOnly={isReadOnly}
                />
              </div>

              {/* Resolution Comments */}
              <div>
                <label className="block font-medium mb-1">
                  Resolution Comments
                </label>
                <CkEditor
                  value={formData.resolutionComments}
                  onChange={(data) =>
                    setFormData({ ...formData, resolutionComments: data })
                  }
                  readOnly={modalMode === "view"}
                />
              </div>

              {/* Attachment */}
              <div>
                <label className="block font-medium mb-1">
                  Attachment
                </label>
                <FileUpload
                  isView={modalMode === "view"}
                  isCombine={false}
                  initialFiles={
                    formData.bugAttachment ? [formData.bugAttachment] : []
                  }
                  onFilesSelected={handleFileChange}
                />
              </div>

              {/* Submit Button */}
              {modalMode !== "view" && (
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    onClick={resetForm}
                    className="px-5 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition"
                  >
                    Cancel
                  </button>

                  {/* Role 3 (Dev) can only update, not add */}
                  {modalMode === "add" || modalMode === "edit" ? (
                    <button
                      onClick={
                        modalMode === "add"
                          ? handleAddBug
                          : handleUpdateBug
                      }
                      className="px-5 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
                    >
                      {modalMode === "add" ? "Add Bug" : "Update Bug"}
                    </button>
                  ) : null}
                </div>
              )}
            </>
          );
        })()}
      </div>
    </div>
  </div>

  );
};

export default BugModal;