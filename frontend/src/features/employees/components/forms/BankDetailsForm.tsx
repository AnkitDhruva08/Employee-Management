// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import { useEffect, useState } from "react";
import {
  User,
  Banknote,
  Landmark,
  CreditCard,
  FileText,
  FileCheck,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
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
      <div className="flex flex-col items-center justify-center min-h-[350px] bg-white">
        <div className="w-10 h-10 rounded-full border-2 border-neutral-200 border-t-blue-600 animate-spin" />
        <p className="mt-3 text-xs font-bold text-neutral-400 uppercase tracking-wider">Loading Bank Details...</p>
      </div>
    );
  }

  const fields = [
    { label: "Account Holder Name", name: "account_holder_name", icon: <User size={15} className="text-neutral-400" /> },
    { label: "Bank Name",           name: "bank_name",           icon: <Banknote size={15} className="text-neutral-400" /> },
    { label: "Branch Name",         name: "branch_name",         icon: <Landmark size={15} className="text-neutral-400" /> },
    { label: "IFSC Code",           name: "ifsc_code",           icon: <FileText size={15} className="text-neutral-400" /> },
    { label: "Account Number",      name: "account_number",      icon: <CreditCard size={15} className="text-neutral-400" /> },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto bg-white border border-neutral-200 rounded-2xl shadow-sm p-8 sm:p-10">
      
      {/* Header Info Block */}
      <div className="text-center mb-10">
        <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg mx-auto mb-3">
          EH
        </div>
        <h2 className="text-2xl font-bold text-neutral-800 tracking-tight">
          {isUpdating ? "Update Bank Records" : "Add Bank Records"}
        </h2>
        <p className="text-neutral-400 text-xs mt-1">
          Configure secure disbursement protocols and verifiable salary credentials
        </p>
      </div>

      <div className="space-y-10">
        {/* ── Bank Information Section ── */}
        <div>
          <SectionTitle title="Direct Deposit Architecture" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">

            {/* Rendered Inputs */}
            {fields.map(({ label, name, icon }: any) => (
              <div key={name}>
                <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                  {icon}
                  <span>{label} <span className="text-red-500">*</span></span>
                </label>
                <input
                  type="text"
                  name={name}
                  value={bankData[name]}
                  onChange={handleChange}
                  onKeyDown={handleKeyDown}
                  className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-neutral-700 text-sm focus:outline-none transition ${
                    errors[name] ? "border-red-500 focus:border-red-500" : "border-neutral-200 focus:border-blue-500"
                  }`}
                />
                {errors[name] && (
                  <p className="text-xs text-red-500 font-medium mt-1.5 flex items-center gap-1">
                    <span>⚠</span> {errors[name]}
                  </p>
                )}
              </div>
            ))}

            {/* Account Type Select Module */}
            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-neutral-500 uppercase tracking-wide mb-2">
                <FileCheck size={15} className="text-neutral-400" />
                <span>Account Type <span className="text-red-500">*</span></span>
              </label>
              <select
                name="account_type"
                value={bankData.account_type}
                onChange={handleChange}
                className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-neutral-700 text-sm focus:outline-none transition cursor-pointer appearance-none ${
                  errors.account_type ? "border-red-500 focus:border-red-500" : "border-neutral-200 focus:border-blue-500"
                }`}
              >
                <option value="">Select Account Type</option>
                <option value="saving">Saving</option>
                <option value="salary">Salary</option>
              </select>
              {errors.account_type && (
                <p className="text-xs text-red-500 font-medium mt-1.5 flex items-center gap-1">
                  <span>⚠</span> {errors.account_type}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ── Document Upload Area ── */}
        <div>
          <SectionTitle title="Verification Statement Proof" />
          <div className="mt-5">
            <label className="block text-xs font-bold text-neutral-400 uppercase tracking-wide mb-2">
              Attach Bank Proof (PDF / Clear Image)
            </label>
            <div className="bg-neutral-50 border border-neutral-200 border-dashed rounded-xl p-4 transition-all duration-200 hover:bg-neutral-100/50">
              <FileUpload
                isView={false}
                isCombine={false}
                initialFiles={bankData.bankPdf ? [bankData.bankPdf] : []}
                onFilesSelected={handleFileChange}
              />
            </div>
          </div>
        </div>

        {/* ── Flow Controls / Action Footers ── */}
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
            className="px-7 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-wide hover:bg-blue-700 transition shadow-sm flex items-center gap-2"
          >
            Save & Continue <ArrowRight className="w-4 h-4" />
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

export default BankDetailsForm;