import { useEffect, useState } from "react";
import FileUpload from "@/shared/components/files/FileUpload";
import {
  fetchDashboardLink,
  fetchDashboard,
  fetchDashboardDetails,
  fetchUserProfile,
} from "@/shared/api";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, ShieldAlert, FileIcon, ShieldCheck } from "lucide-react";
import { toast } from "@/shared/components/feedback/Toast";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const OfficeDocumentsForm = ({ onNext, onPrev }: any) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [userData, setUserData] = useState<any>(null);

  const [employeeFormData, setEmployeeFormData] = useState({
    employee_id: id || null,
    photo: null,
    aadhar: null,
    pan: null,
    dl: null,
    appointment: null,
    promotion: null,
    resume: null,
    esic_card: null,
    insurance_number: "",
    epf_member: "",
    uan: "",
  });

  const [existingDocs, setExistingDocs] = useState<Record<string, any>>({});
  const [isUpdating, setIsUpdating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formErrors, setFormErrors] = useState<Record<string, any>>({});

  const token = localStorage.getItem("token");

  const fetchEmployeeDocuments = async () => {
    if (id) {
      try {
        setLoading(true);
        const response = await fetch(
          `${API_BASE_URL}/employee-documents/${id}/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (!response.ok) {
          if (response.status === 404) { setIsUpdating(false); setLoading(false); return; }
          throw new Error("Unauthorized or an error occurred while fetching records.");
        }

        const data = await response.json();
        const doc = Array.isArray(data) && data.length > 0 ? data[0] : data;

        if (doc && Object.keys(doc).length > 0) {
          setEmployeeFormData((prev) => ({
            ...prev,
            insurance_number: doc.insurance_number || "",
            epf_member: doc.epf_member || "",
            uan: doc.uan || "",
            photo: null, aadhar: null, pan: null, dl: null,
            appointment: null, promotion: null, resume: null, esic_card: null,
          }));
          setExistingDocs({
            photo: doc.photo, aadhar: doc.aadhar, pan: doc.pan, dl: doc.dl,
            appointment: doc.appointment, promotion: doc.promotion,
            resume: doc.resume, esic_card: doc.esic_card,
          });
          setIsUpdating(true);
        } else {
          setIsUpdating(false);
        }
        setLoading(false);
      } catch (err) {
        console.error(err);
        toast.error("Fetch Error", "Failed to load verification documents.");
        setLoading(false);
      }
    } else {
      setLoading(false);
      setIsUpdating(false);
    }
  };

  useEffect(() => {
    const loadAllData = async () => {
      try {
        setLoading(true);
        await fetchDashboardLink(token);
        await fetchDashboard(token);
        await fetchEmployeeDocuments();
        await fetchUserProfile(token);
        const dashData = await fetchDashboardDetails(token);
        setUserData(dashData);
      } catch (err) {
        console.error(err);
        toast.error("Initialization Failed", "Could not synchronize user identity contexts.");
      } finally {
        setLoading(false);
      }
    };
    loadAllData();
  }, [token, id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEmployeeFormData({ ...employeeFormData, [name]: value });
    setFormErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  const validateFile = (file, fieldName, allowedTypes, errorMessage) => {
    if (!file) return true;
    const fileType = file.type;
    const fileExtension = file.name.split(".").pop().toLowerCase();
    const isAllowed = allowedTypes.includes(fileType) || allowedTypes.some((t) => fileExtension === t.split("/")[1]);
    if (!isAllowed) {
      toast.error("Invalid File Type", errorMessage);
      setFormErrors((prev) => ({ ...prev, [fieldName]: errorMessage }));
      return false;
    }
    return true;
  };

  const handleFileChange = (fieldName, files) => {
    const selectedFile = files[0] instanceof File ? files[0] : files[0]?.file;
    let allowedTypes: any[] = [];
    let errorMessage = "";
    if (fieldName === "photo") {
      allowedTypes = ["image/jpeg", "image/png"];
      errorMessage = "Photo can only be JPG or PNG formats.";
    } else {
      allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
      errorMessage = `${fieldName.replace(/_/g, " ").toUpperCase()} can only be JPG, PNG, or PDF formats.`;
    }
    const isValid = selectedFile ? validateFile(selectedFile, fieldName, allowedTypes, errorMessage) : true;
    if (isValid) {
      setEmployeeFormData((prev) => ({ ...prev, [fieldName]: selectedFile || null }));
      setFormErrors((prev) => ({ ...prev, [fieldName]: "" }));
    } else {
      setEmployeeFormData((prev) => ({ ...prev, [fieldName]: null }));
    }
  };

  const handleFileDelete = (fieldName) => {
    setEmployeeFormData((prev) => ({ ...prev, [fieldName]: null }));
    setExistingDocs((prev) => ({ ...prev, [fieldName]: null }));
    setFormErrors((prev) => ({ ...prev, [fieldName]: "" }));
  };

  const validateForm = () => {
    let errors: Record<string, any> = {};
    let isValid = true;
    if (!employeeFormData.aadhar && !existingDocs.aadhar) {
      errors.aadhar = "Aadhar Card is required.";
      toast.error("Validation Notice", errors.aadhar);
      isValid = false;
    }
    if (!employeeFormData.pan && !existingDocs.pan) {
      errors.pan = "PAN Card is required.";
      toast.error("Validation Notice", errors.pan);
      isValid = false;
    }
    setFormErrors(errors);
    return isValid;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    setLoading(true);

    try {
      const formData = new FormData();
      const method = isUpdating ? "PUT" : "POST";
      for (const key in employeeFormData) {
        const value = employeeFormData[key];
        if (value instanceof File) formData.append(key, value);
        else if (typeof value === "string" && value !== null && value !== undefined && value !== "") formData.append(key, value);
      }
      if (isUpdating) {
        for (const fieldName of ["photo","aadhar","pan","dl","appointment","promotion","resume","esic_card"]) {
          if (employeeFormData[fieldName] === null && existingDocs[fieldName]) formData.append(`${fieldName}_deleted`, "true");
        }
      }
      const endpoint = isUpdating
        ? `${API_BASE_URL}/employee-documents/${id}/`
        : `${API_BASE_URL}/employee-documents/`;

      const response = await fetch(endpoint, { method, headers: { Authorization: `Bearer ${token}` }, body: formData });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Server validation rejected documents.");
      }

      toast.success("Saved Successfully", "Document repository successfully committed.");
      setIsUpdating(true);
      await fetchEmployeeDocuments();

      setTimeout(() => {
        const userRoleId = userData?.role_id;
        const isCompany = userData?.is_company;
        const isOwnProfile = parseInt(id) === userData?.id;
        if (isOwnProfile) navigate("/profile-page");
        else if ((userRoleId === 1 || userRoleId === 2 || isCompany) && !isOwnProfile) navigate("/employee-details");
        else navigate("/profile-page");
      }, 1500);

    } catch (err) {
      console.error(err);
      toast.error("Submission Failure", err.message || "An unexpected error occurred during record preservation.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[350px] bg-white">
        <div className="w-10 h-10 rounded-full border-2 border-neutral-200 border-t-blue-600 animate-spin" />
        <p className="mt-3 text-xs font-bold text-neutral-400 uppercase tracking-wider">Synchronizing Form Elements...</p>
      </div>
    );
  }

  const docFields = [
    { key: "photo",       label: "Photograph",        required: false, accept: ".jpg,.jpeg,.png"      },
    { key: "aadhar",      label: "Aadhar Card",        required: true,  accept: ".jpg,.jpeg,.png,.pdf" },
    { key: "pan",         label: "PAN Card",           required: true,  accept: ".jpg,.jpeg,.png,.pdf" },
    { key: "dl",          label: "Driving License",    required: false, accept: ".jpg,.jpeg,.png,.pdf" },
    { key: "appointment", label: "Appointment Letter", required: false, accept: ".jpg,.jpeg,.png,.pdf" },
    { key: "promotion",   label: "Promotion Letter",   required: false, accept: ".jpg,.jpeg,.png,.pdf" },
    { key: "resume",      label: "Resume Documentation", required: false, accept: ".jpg,.jpeg,.png,.pdf" },
    { key: "esic_card",   label: "ESIC Document Card", required: false, accept: ".jpg,.jpeg,.png,.pdf" },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto bg-white border border-neutral-200 rounded-2xl shadow-sm p-8 sm:p-10">
      
      {/* Header Context View */}
      <div className="text-center mb-10">
        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg mx-auto mb-3">
          ED
        </div>
        <h2 className="text-2xl font-bold text-neutral-800 tracking-tight">
          {isUpdating ? "Modify Document Attachments" : "Upload Verification Documents"}
        </h2>
        <p className="text-neutral-400 text-xs mt-1">
          Maintain encrypted identity proofs and official employment documentation metrics
        </p>
      </div>

      <div className="space-y-10">

        {/* ── Employment Registry Sub-Numbers ── */}
        <div>
          <SectionTitle title="Employment Registry Numbers" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 mt-5">
            {[
              { id: "insurance_number", label: "Insurance Number", icon: <ShieldCheck className="w-3.5 h-3.5 text-neutral-400" /> },
              { id: "epf_member",       label: "EPF Member ID",   icon: <FileIcon className="w-3.5 h-3.5 text-neutral-400" /> },
              { id: "uan",              label: "Universal Account No (UAN)", icon: <ShieldAlert className="w-3.5 h-3.5 text-neutral-400" /> },
            ].map(({ id: fieldId, label, icon }: any) => (
              <div key={fieldId}>
                <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                  {icon}
                  <span>{label}</span>
                </label>
                <input
                  type="text"
                  id={fieldId}
                  name={fieldId}
                  value={employeeFormData[fieldId]}
                  onChange={handleChange}
                  onKeyDown={handleKeyDown}
                  className="w-full px-3.5 py-2.5 bg-white border border-neutral-200 rounded-xl text-neutral-700 text-sm focus:outline-none focus:border-blue-500 transition"
                />
              </div>
            ))}
          </div>
        </div>

        {/* ── File Drag Drop Grid Layout ── */}
        <div>
          <SectionTitle title="Identity & Policy Proof Dossier" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
            {docFields.map(({ key, label, required, accept }: any) => (
              <div key={key} className="bg-white border border-neutral-200 rounded-xl p-5 shadow-none flex flex-col justify-between">
                <div className="mb-3">
                  <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider">
                    {label}
                    {required ? (
                      <span className="text-red-500 ml-1">*</span>
                    ) : (
                      <span className="text-neutral-400 ml-1 text-[10px] lowercase font-normal italic">(optional)</span>
                    )}
                  </label>
                </div>
                
                <div className="bg-neutral-50 border border-neutral-200 border-dashed rounded-xl p-3 hover:bg-neutral-100/50 transition">
                  <FileUpload
                    isView={false}
                    isCombine={false}
                    initialFiles={existingDocs[key] ? [`${API_BASE_URL}${existingDocs[key]}`] : []}
                    accept={accept}
                    onFilesSelected={(files) => handleFileChange(key, files)}
                    onDeletedFiles={() => handleFileDelete(key)}
                  />
                </div>
                
                {formErrors[key] && (
                  <p className="text-[11px] text-red-500 font-medium mt-2 flex items-center gap-1">
                    <span>⚠</span> {formErrors[key]}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── Footer Navigation Matrix ── */}
        <div className="flex justify-between items-center pt-6 border-t border-neutral-100 mt-4">
          <button
            type="button"
            onClick={onPrev}
            className="px-5 py-2.5 bg-white text-neutral-500 border border-neutral-200 rounded-xl font-bold text-xs uppercase tracking-wide hover:bg-neutral-50 hover:text-neutral-700 transition flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Previous Step
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="px-7 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-wide hover:bg-blue-700 transition shadow-sm flex items-center gap-2 disabled:opacity-50"
          >
            {isUpdating ? "Commit Changes" : "Complete Validation"} <Check className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}

const SectionTitle = ({ title }: any) => (
  <div className="flex items-center gap-3">
    <h3 className="text-sm font-bold text-neutral-800 uppercase tracking-wider">
      {title}
    </h3>
    <div className="flex-1 h-px bg-neutral-100" />
  </div>
);

export default OfficeDocumentsForm;