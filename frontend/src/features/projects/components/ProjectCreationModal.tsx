// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useState, useEffect } from "react";
import Select from "react-select";
import CkEditor from "@/shared/components/editor/CkEditor";
import FileUpload from "@/shared/components/files/FileUpload";
import { X, FolderPlus, Save, FileText, CheckCircle2 } from "lucide-react";
import { toast } from "@/shared/components/feedback/Toast";
import { fetchCurrentUserDetails } from "@/shared/api";

const ProjectCreationModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  employees,
  isEditMode,
}: any) => {
  const [formData, setFormData] = useState(() =>
    getInitialFormData(initialData, isEditMode)
  );
  const [originalDescription, setOriginalDescription] = useState("");
  const [existingSrsFileUrl, setExistingSrsFileUrl] = useState("");
  const [existingWireframeFileUrl, setExistingWireframeFileUrl] = useState("");
  const [loggedInEmployeeName, setLoggedInEmployeeName] = useState("");

  const token = localStorage.getItem("token");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isEmployee = roleId === 3;
  const isManagerOrAdmin = roleId === 1;
  const isCompany = localStorage.getItem("is_company") === "true";

  const phaseOptions = [
    { value: "Planning", label: "Planning" },
    { value: "Development", label: "Development" },
    { value: "Testing", label: "Testing" },
    { value: "Deployment", label: "Deployment" },
  ];

  const statusOptions = [
    { value: "In Progress", label: "In Progress" },
    { value: "Done", label: "Done" },
    { value: "Blocked", label: "Blocked" },
    { value: "Planned", label: "Planned" },
    { value: "On Hold", label: "On Hold" },
  ];

  const employeeOptions = employees.map((emp) => ({
    value: emp.id,
    label: emp.username,
  }));

  // ── Clean & Sleek modern select styles ──
  const lightSelectStyles = {
    control: (base, state) => ({
      ...base,
      backgroundColor: "#ffffff",
      borderColor: state.isFocused ? "#2563eb" : "#e2e8f0",
      boxShadow: state.isFocused ? "0 0 0 4px rgba(37, 99, 235, 0.1)" : "none",
      color: "#0f172a",
      borderRadius: "0.75rem",
      padding: "2px 4px",
      minHeight: "44px",
      transition: "all 0.2s ease",
      "&:hover": { borderColor: "#2563eb" },
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "0.75rem",
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      overflow: "hidden",
      zIndex: 60,
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#2563eb"
        : state.isFocused
        ? "#f1f5f9"
        : "transparent",
      color: state.isSelected ? "#ffffff" : "#334155",
      padding: "10px 14px",
      fontSize: "0.875rem",
      fontWeight: "500",
      cursor: "pointer",
      "&:active": { backgroundColor: "#2563eb" },
    }),
    multiValue: (base) => ({
      ...base,
      backgroundColor: "#eff6ff",
      borderRadius: "0.5rem",
      border: "1px solid #bfdbfe",
    }),
    multiValueLabel: (base) => ({
      ...base,
      color: "#1e40af",
      fontWeight: "500",
      padding: "2px 6px",
    }),
    multiValueRemove: (base) => ({
      ...base,
      color: "#2563eb",
      borderRadius: "0.5rem",
      "&:hover": { backgroundColor: "#dbeafe", color: "#1e40af" },
    }),
    singleValue: (base) => ({ ...base, color: "#0f172a", fontSize: "0.875rem", fontWeight: "500" }),
    placeholder: (base) => ({ ...base, color: "#94a3b8", fontSize: "0.875rem" }),
  };

  function getInitialFormData(data = null, isEdit = false) {
    if (isEdit && data) {
      return {
        project_name: data.project_name || "",
        description: data.description || "",
        startDate: data.start_date ? data.start_date.slice(0, 10) : "",
        endDate: data.end_date ? data.end_date.slice(0, 10) : "",
        status: data.status || "In Progress",
        phase: data.phase || "",
        companyName: data.company_name || "",
        clientName: data.client_name || "",
        assignedTo: Array.isArray(data.assigned_to)
          ? data.assigned_to.map((emp) => (typeof emp === "object" ? emp.id : emp))
          : [],
        designAvailable: data.design_available || false,
        srsFile: null,
        wireframeFile: null,
      };
    }
    return {
      project_name: "",
      description: "",
      startDate: "",
      endDate: "",
      status: "In Progress",
      phase: "",
      companyName: "",
      clientName: "",
      assignedTo: [],
      designAvailable: false,
      srsFile: null,
      wireframeFile: null,
    };
  }

  useEffect(() => {
    if (isOpen) {
      const initial = getInitialFormData(initialData, isEditMode);
      setFormData(initial);

      if (isEditMode && initialData) {
        setOriginalDescription(initialData.description || "");
      } else {
        setOriginalDescription("");
      }

      setExistingSrsFileUrl(initialData?.srs_file || "");
      setExistingWireframeFileUrl(initialData?.wireframe_file || "");
    }

    const fetchLoggedInUserDetails = async () => {
      try {
        const userDetails = await fetchCurrentUserDetails(token);
        if (isCompany && userDetails?.company_name) {
          setLoggedInEmployeeName(userDetails.company_name);
        } else if (userDetails?.first_name && userDetails?.last_name) {
          setLoggedInEmployeeName(`${userDetails.first_name} ${userDetails.last_name}`);
        } else {
          setLoggedInEmployeeName("User");
        }
      } catch (error) {
        console.error("Failed to fetch logged-in employee details:", error);
      }
    };

    if (token) {
      fetchLoggedInUserDetails();
    }
  }, [isOpen, isEditMode, initialData, token, isCompany]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSelectChange = (selectedOptions, { name }) => {
    if (name === "assignedTo") {
      setFormData((prev) => ({
        ...prev,
        assignedTo: selectedOptions ? selectedOptions.map((option) => option.value) : [],
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: selectedOptions ? selectedOptions.value : "",
      }));
    }
  };

  const handleDescriptionChange = (newDescription) => {
    if (isEmployee && isEditMode) {
      if (!newDescription.startsWith(originalDescription) || newDescription.length < originalDescription.length) {
        toast.error(
          "Cannot Edit Previous Content",
          "As an employee, you can only add new updates to the description. Previous content cannot be removed or altered."
        );
        return setFormData((prev) => ({
          ...prev,
          description: originalDescription,
        }));
      }
    }
    setFormData((prev) => ({ ...prev, description: newDescription }));
  };

  const validateForm = () => {
    const newErrors: Record<string, any> = {};
    if (!formData.description.trim() || formData.description.trim() === "<p></p>") {
      newErrors.description = "Description cannot be empty.";
    }
    if (!isEditMode || isManagerOrAdmin) {
      if (!formData.project_name.trim()) newErrors.project_name = "Project name is required.";
      if (!formData.startDate) newErrors.startDate = "Start date is required.";
      if (formData.assignedTo.length === 0) newErrors.assignedTo = "Please assign at least one employee.";
    }
    if (!formData.endDate) newErrors.endDate = "Expected Completion Date is required.";
    if (!formData.phase) newErrors.phase = "Phase is required.";

    if (Object.keys(newErrors).length > 0) {
      const errorMessages = Object.values(newErrors).join(" • ");
      toast.error("Validation Error", errorMessages);
      return false;
    }
    return true;
  };

  const handleSubmitForm = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    let finalDescription = formData.description;
    if (isEmployee && isEditMode) {
      const now = new Date();
      const options = { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" };
      const formattedDate = now.toLocaleDateString("en-US", options);
      const updateHeader = `<p><strong>${loggedInEmployeeName} updated on ${formattedDate}:</strong></p>`;

      let newlyAddedContent = "";
      if (formData.description.length > originalDescription.length) {
        newlyAddedContent = formData.description.substring(originalDescription.length);
      }

      const hasNewContent = newlyAddedContent.trim() !== "" && newlyAddedContent.trim() !== "<p></p>";
      if (hasNewContent) {
        finalDescription = `${originalDescription}${updateHeader}${newlyAddedContent}`;
      } else if (originalDescription.trim() === "" && formData.description.trim() !== "" && formData.description.trim() !== "<p></p>") {
        finalDescription = `${updateHeader}${formData.description}`;
      } else {
        finalDescription = originalDescription;
      }
    }

    onSubmit({ ...formData, description: finalDescription });
    toast.success(
      isEditMode ? "Project Updated" : "Project Created",
      isEditMode ? "Project changes have been saved successfully." : "Your new project has been created successfully!"
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white w-full max-w-5xl h-[90vh] flex flex-col rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        
        {/* Header - Sticky Header */}
        <div className="shrink-0 bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 bg-white/15 rounded-xl flex items-center justify-center backdrop-blur-md shadow-inner">
              <FolderPlus className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-wide">
                {isEditMode ? "Update Project Meta" : "Create New Project"}
              </h2>
              <p className="text-blue-100/80 text-xs font-medium mt-0.5">
                {isEditMode ? "Modify parameters, timelines, and asset uploads" : "Specify workflow parameters, core deadlines, and configurations"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 active:bg-white/20 rounded-xl transition-all duration-200 text-white/90 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Dynamic Scrollable Form Content */}
        <form onSubmit={handleSubmitForm} className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/40">
          
          {/* Section 1: Core Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="space-y-2 md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Project Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="project_name"
                value={formData.project_name}
                onChange={handleChange}
                className="w-full h-11 px-4 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 text-sm font-medium text-slate-800 placeholder-slate-400 transition-all"
                placeholder="e.g. Enterprise Cloud Analytics Platform"
                required
                disabled={isEditMode && !(roleId === 1 || isCompany)}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Company Name
              </label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                className="w-full h-11 px-4 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 text-sm font-medium text-slate-800 placeholder-slate-400 transition-all"
                placeholder="Enter client company branch"
                disabled={isEditMode && !(roleId === 1 || isCompany)}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Client Name
              </label>
              <input
                type="text"
                name="clientName"
                value={formData.clientName}
                onChange={handleChange}
                className="w-full h-11 px-4 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 text-sm font-medium text-slate-800 placeholder-slate-400 transition-all"
                placeholder="Enter primary point of contact"
                disabled={isEditMode && !(roleId === 1 || isCompany)}
              />
            </div>
          </div>

          {/* Section 2: Progress & Lifecycle Windows */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Start Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full h-11 px-4 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 text-sm font-medium text-slate-700 transition-all"
                required
                disabled={isEditMode}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Completion Deadline <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                className="w-full h-11 px-4 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 text-sm font-medium text-slate-700 transition-all"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Current Phase <span className="text-rose-500">*</span>
              </label>
              <Select
                name="phase"
                options={phaseOptions}
                value={phaseOptions.find((o) => o.value === formData.phase)}
                onChange={(opt) => handleSelectChange(opt, { name: "phase" })}
                styles={lightSelectStyles}
                placeholder="Choose phase..."
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Status Flag
              </label>
              <Select
                name="status"
                options={statusOptions}
                value={statusOptions.find((o) => o.value === formData.status)}
                onChange={(opt) => handleSelectChange(opt, { name: "status" })}
                styles={lightSelectStyles}
                placeholder="Choose status..."
              />
            </div>
          </div>

          {/* Section 3: Rich Description Area */}
          <div className="space-y-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Detailed Scope & Execution Log <span className="text-rose-500">*</span>
            </label>
            <div className="border border-slate-200 rounded-xl overflow-hidden focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
              <CkEditor value={formData.description} onChange={handleDescriptionChange} />
            </div>
            {isEmployee && isEditMode && (
              <p className="text-xs text-amber-600 font-medium flex items-center gap-1.5 mt-2 bg-amber-50 p-2 rounded-lg border border-amber-200/50">
                <span>💡</span> Append-Only Protection Mode: Your active engineer profile only permits non-destructive documentation increments.
              </p>
            )}
          </div>

          {/* Section 4: Resource Allocation */}
          <div className="space-y-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Assigned Engineering Resources <span className="text-rose-500">*</span>
            </label>
            <Select
              name="assignedTo"
              options={employeeOptions}
              isMulti
              value={employeeOptions.filter((opt) => formData.assignedTo.includes(opt.value))}
              onChange={(opts) => handleSelectChange(opts, { name: "assignedTo" })}
              styles={lightSelectStyles}
              placeholder="Map developers or engineers to this workspace..."
            />
          </div>

          {/* Section 5: Structural Verification Documentation */}
          {/* Section 5: Structural Verification Documentation */}
<div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
        <FileText className="w-5 h-5" />
      </div>
      <div>
        <h3 className="font-bold text-sm text-slate-800 tracking-wide">
          Project Verification Assets
        </h3>
        <p className="text-slate-400 text-[11px] mt-0.5">
          Attach critical SRS schemas and design layout blueprint modules
        </p>
      </div>
    </div>
    
    {/* Clean Light-Themed Design Toggle Container */}
    <label className="inline-flex items-center gap-3 px-4 py-2 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl cursor-pointer transition-all self-start sm:self-auto group">
      <input
        type="checkbox"
        name="designAvailable"
        checked={formData.designAvailable}
        onChange={handleChange}
        className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500/20 cursor-pointer"
        disabled={isEditMode && !isManagerOrAdmin}
      />
      <span className="text-xs font-semibold text-slate-600 select-none group-hover:text-slate-800 transition-colors">
        Include Interface Wireframes
      </span>
    </label>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    {/* SRS Container */}
    <div className="space-y-2.5 bg-slate-50/50 border border-slate-200/60 p-5 rounded-xl transition-all hover:border-slate-300/80">
      <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-400">
        SRS Document Matrix
      </label>
      <div className="bg-white rounded-lg border border-slate-100 p-2 shadow-sm">
        <FileUpload
          isView={isEmployee}
          isCombine={false}
          initialFiles={existingSrsFileUrl ? [existingSrsFileUrl] : []}
          onFilesSelected={
            isManagerOrAdmin
              ? (files) => {
                  const selected = files[0];
                  setFormData((prev) => ({
                    ...prev,
                    srsFile: selected instanceof File ? selected : null,
                    srsFileUrl: typeof selected === "string" ? selected : "",
                  }));
                  setExistingSrsFileUrl("");
                }
              : undefined
          }
          disabled={isEmployee}
        />
      </div>
    </div>

    {/* Wireframe Container */}
    {formData.designAvailable ? (
      <div className="space-y-2.5 bg-slate-50/50 border border-slate-200/60 p-5 rounded-xl transition-all hover:border-slate-300/80 animate-fade-in">
        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-400">
          UI/UX Wireframe Matrix
        </label>
        <div className="bg-white rounded-lg border border-slate-100 p-2 shadow-sm">
          <FileUpload
            isView={isEmployee}
            isCombine={false}
            initialFiles={existingWireframeFileUrl ? [existingWireframeFileUrl] : []}
            onFilesSelected={
              isManagerOrAdmin
                ? (files) => {
                    const selected = files[0];
                    setFormData((prev) => ({
                      ...prev,
                      wireframeFile: selected instanceof File ? selected : null,
                      wireframeFileUrl: typeof selected === "string" ? selected : "",
                    }));
                    setExistingWireframeFileUrl("");
                  }
                : undefined
            }
            disabled={isEmployee}
          />
        </div>
      </div>
    ) : (
      <div className="flex items-center justify-center border-2 border-dashed border-slate-200 p-6 rounded-xl text-center bg-slate-50/30">
        <p className="text-xs text-slate-400 font-medium max-w-[260px] leading-relaxed">
          Wireframe asset workspaces are disabled. Use the toggle switch above to initialize visual design attachment slots.
        </p>
      </div>
    )}
  </div>
</div>
        </form>

        {/* Footer Actions - Sticky Footer */}
        <div className="shrink-0 bg-slate-50 px-8 py-4 flex justify-end items-center gap-3 border-t border-slate-200/80">
          <button
            type="button"
            onClick={onClose}
            className="px-5 h-10 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-800 active:bg-slate-100 transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmitForm}
            className="px-5 h-10 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 active:bg-blue-800 shadow-sm hover:shadow flex items-center gap-2 transition-all"
          >
            {isEditMode ? (
              <>
                <Save size={14} /> Commit Scope Updates
              </>
            ) : (
              <>
                <CheckCircle2 size={14} /> Initialize Project Workspace
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectCreationModal;