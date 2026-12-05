// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Card, Field, PageLoader } from "@/shared/components/ui";
import { useParams } from "react-router-dom";
import FileUpload from "@/shared/components/files/FileUpload";
import { toast } from "@/shared/components/feedback/Toast";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const BankDetailsForm = ({ onNext, onPrev }: any) => {
  const token = localStorage.getItem("token");
  const { id } = useParams();

  const [bankData, setBankData] = useState({
    employee_id: id || null,
    account_holder_name: "",
    bank_name: "",
    branch_name: "",
    ifsc_code: "",
    account_number: "",
    account_type: "",
    bankPdf: null,
  });

  const [errors, setErrors] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  const validate = () => {
    let currentErrors: Record<string, any> = {};
    let isValid = true;

    if (!bankData.account_holder_name.trim()) {
      currentErrors.account_holder_name = "Account holder name is required.";
      isValid = false;
    }
    if (!bankData.bank_name.trim()) {
      currentErrors.bank_name = "Bank name is required.";
      isValid = false;
    }
    if (!bankData.branch_name.trim()) {
      currentErrors.branch_name = "Branch name is required.";
      isValid = false;
    }
    if (!bankData.ifsc_code.trim()) {
      currentErrors.ifsc_code = "IFSC code is required.";
      isValid = false;
    }
    if (!bankData.account_number.trim()) {
      currentErrors.account_number = "Account number is required.";
      isValid = false;
    } else if (
      bankData.account_number.length < 9 ||
      bankData.account_number.length > 18 ||
      !/^\d+$/.test(bankData.account_number)
    ) {
      currentErrors.account_number = "Account number must be between 9–18 digits.";
      isValid = false;
    }
    if (!bankData.account_type) {
      currentErrors.account_type = "Please select an account type.";
      isValid = false;
    }

    setErrors(currentErrors);
    return isValid;
  };

  const fetchBankDetails = async () => {
    setLoading(true);
    if (id) {
      try {
        const response = await fetch(
          `${API_BASE_URL}/employee-bank-details/${id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!response.ok) throw new Error("Failed to fetch bank details.");
        const data = await response.json();
        if (data?.length > 0) {
          const bank = data[0];
          setBankData({
            employee_id: id,
            account_holder_name: bank.account_holder_name || "",
            bank_name: bank.bank_name || "",
            branch_name: bank.branch_name || "",
            ifsc_code: bank.ifsc_code || "",
            account_number: bank.account_number || "",
            account_type: bank.account_type || "",
            bankPdf: bank.bank_details_pdf || null,
          });
          setIsUpdating(true);
        }
      } catch (err) {
        console.error(err);
        toast.error("Fetch Error", "Failed to retrieve existing financial profiles.");
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBankDetails();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setBankData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleFileChange = (files) => {
    setBankData((prev) => ({ ...prev, bankPdf: files.length > 0 ? files[0] : null }));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    if (!validate()) {
      toast.error("Validation Error", "Please look over the highlighted fields before proceeding.");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.append("employee_id", bankData.employee_id);
    formData.append("account_holder_name", bankData.account_holder_name);
    formData.append("bank_name", bankData.bank_name);
    formData.append("branch_name", bankData.branch_name);
    formData.append("ifsc_code", bankData.ifsc_code);
    formData.append("account_number", bankData.account_number);
    formData.append("account_type", bankData.account_type);
    if (bankData.bankPdf instanceof File) {
      formData.append("bank_details_pdf", bankData.bankPdf);
    }

    const endpoint = isUpdating
      ? `${API_BASE_URL}/employee-bank-details/${id}/`
      : `${API_BASE_URL}/employee-bank-details/`;
    const method = isUpdating ? "PUT" : "POST";

    try {
      const response = await fetch(endpoint, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData?.detail || "Failed to commit financial payload.");
      }

      const responseData = await response.json();
      toast.success("Success", "Bank settlement information verified and updated.");
      setIsUpdating(true);
      setBankData((prev) => ({
        ...prev,
        id: responseData.id || prev.id,
        bankPdf: null,
      }));

      if (onNext) setTimeout(() => onNext(), 800);
    } catch (err) {
      console.error(err);
      toast.error("Submission Error", err.message || "Failed to update financial configuration records.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <PageLoader label="Loading bank details…" />
      </div>
    );
  }

  const fields = [
    { label: "Account holder name", name: "account_holder_name" },
    { label: "Bank name",           name: "bank_name" },
    { label: "Branch name",         name: "branch_name" },
    { label: "IFSC code",           name: "ifsc_code" },
    { label: "Account number",      name: "account_number" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-ink-900">{isUpdating ? "Update bank details" : "Add bank details"}</h3>
        <p className="mt-0.5 text-sm text-ink-500">Salary account information and supporting proof.</p>
      </div>

      <Card title="Bank information">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {fields.map(({ label, name }: any) => (
            <Field key={name} label={label} required error={errors[name]}>
              <input
                type="text"
                name={name}
                value={bankData[name]}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                className={`form-input ${errors[name] ? "!border-red-300" : ""}`}
              />
            </Field>
          ))}

          <Field label="Account type" required error={errors.account_type}>
            <select
              name="account_type"
              value={bankData.account_type}
              onChange={handleChange}
              className={`form-input cursor-pointer ${errors.account_type ? "!border-red-300" : ""}`}
            >
              <option value="">Select account type</option>
              <option value="saving">Saving</option>
              <option value="salary">Salary</option>
            </select>
          </Field>
        </div>
      </Card>

      <Card title="Verification proof" description="Attach bank proof (PDF or clear image).">
        <div className="rounded-xl border border-dashed border-ink-200 bg-ink-50 p-4">
          <FileUpload
            isView={false}
            isCombine={false}
            initialFiles={bankData.bankPdf ? [bankData.bankPdf] : []}
            onFilesSelected={handleFileChange}
          />
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <button type="button" onClick={onPrev} className="btn-secondary">
          <ArrowLeft className="h-4 w-4" /> Previous
        </button>
        <button type="button" onClick={handleSubmit} className="btn-primary">
          Save & continue <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default BankDetailsForm;
