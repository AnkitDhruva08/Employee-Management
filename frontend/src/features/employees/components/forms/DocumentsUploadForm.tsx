import { useEffect, useState } from "react";
import FileUpload from "@/shared/components/files/FileUpload";
import {
  fetchDashboardLink,
  fetchDashboard,
  fetchDashboardDetails,
  fetchUserProfile,
} from "@/shared/api";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { Card, Field, PageLoader } from "@/shared/components/ui";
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
      <div className="card">
        <PageLoader label="Loading documents…" />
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
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-ink-900">{isUpdating ? "Update documents" : "Upload documents"}</h3>
        <p className="mt-0.5 text-sm text-ink-500">Identity proofs and official employment documents.</p>
      </div>

      <Card title="Registry numbers">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
          {[
            { id: "insurance_number", label: "Insurance number" },
            { id: "epf_member",       label: "EPF member ID" },
            { id: "uan",              label: "Universal account no. (UAN)" },
          ].map(({ id: fieldId, label }: any) => (
            <Field key={fieldId} label={label}>
              <input
                type="text"
                id={fieldId}
                name={fieldId}
                value={employeeFormData[fieldId]}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                className="form-input"
              />
            </Field>
          ))}
        </div>
      </Card>

      <Card title="Identity & policy documents">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {docFields.map(({ key, label, required, accept }: any) => (
            <div key={key} className="flex flex-col rounded-xl border border-ink-200 p-4">
              <p className="form-label">
                {label}
                {required ? (
                  <span className="ml-0.5 text-red-500">*</span>
                ) : (
                  <span className="ml-1 text-xs font-normal text-ink-400">(optional)</span>
                )}
              </p>
              <div className="rounded-xl border border-dashed border-ink-200 bg-ink-50 p-3">
                <FileUpload
                  isView={false}
                  isCombine={false}
                  initialFiles={existingDocs[key] ? [`${API_BASE_URL}${existingDocs[key]}`] : []}
                  accept={accept}
                  onFilesSelected={(files) => handleFileChange(key, files)}
                  onDeletedFiles={() => handleFileDelete(key)}
                />
              </div>
              {formErrors[key] && <p className="form-error">{formErrors[key]}</p>}
            </div>
          ))}
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <button type="button" onClick={onPrev} className="btn-secondary">
          <ArrowLeft className="h-4 w-4" /> Previous
        </button>
        <button type="button" onClick={handleSubmit} disabled={loading} className="btn-primary">
          {isUpdating ? "Save changes" : "Finish"} <Check className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default OfficeDocumentsForm;
