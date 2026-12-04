import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PersonalInfoForm from "@/features/employees/components/forms/PersonalInfoForm";
import EmergencyContactForm from "@/features/employees/components/forms/EmergencyContactForm";
import NomineeDetailsForm from "@/features/employees/components/forms/NomineeDetailsForm";
import BankDetailsForm from "@/features/employees/components/forms/BankDetailsForm";
import DocumentsUploadForm from "@/features/employees/components/forms/DocumentsUploadForm";
import { fetchUserProfile } from "@/shared/api";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, PageLoader } from "@/shared/components/ui";
import { Check } from "lucide-react";

const steps = [
  "Personal Info",
  "Emergency Contact",
  "Nominee Details",
  "Bank Details",
  "Documents",
];

const EmployeeForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);

  const token = localStorage.getItem("token");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company");

  const canOnlyEditPersonalInfo = roleId === 1 || roleId === 2 || isCompany;

  const stepProps = {
    onNext: () => {
      setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    },
    onPrev: () => setCurrentStep((prev) => Math.max(prev - 1, 0)),
    employeeId: id,
    hideNavigation: canOnlyEditPersonalInfo,
    redirectAfterSubmit: canOnlyEditPersonalInfo,
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0: return <PersonalInfoForm {...stepProps} />;
      case 1: return <EmergencyContactForm {...stepProps} />;
      case 2: return <NomineeDetailsForm {...stepProps} />;
      case 3: return <BankDetailsForm {...stepProps} />;
      case 4: return <DocumentsUploadForm {...stepProps} />;
      default: return null;
    }
  };

  const fetchData = async () => {
    try {
      const profileData = await fetchUserProfile(token);
      setUserProfile(profileData.data || profileData);

      setLoading(false);
    } catch (err) {
      setError("Failed to fetch data.");
      setLoading(false);
      navigate("/login");
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  return (
    <AppShell title="Employees">
      <PageHeader
        breadcrumbs={[{ label: "Employees", to: "/employee-details" }, { label: "Employee workspace" }]}
        title="Employee workspace"
        description={`Step ${currentStep + 1} of ${steps.length}: ${steps[currentStep]}`}
      />

      <div className="mx-auto max-w-5xl">
        {/* Progress tracker */}
        <div className="card mb-6 p-6">
          <ol className="mx-auto flex w-full max-w-3xl items-start">
            {steps.map((label, index) => {
              const isActive = index === currentStep;
              const isCompleted = index < currentStep;
              return (
                <li key={label} className="relative flex flex-1 flex-col items-center">
                  {index < steps.length - 1 && (
                    <div className="absolute left-1/2 right-[-50%] top-[18px] h-0.5 bg-ink-200">
                      <div className="h-full bg-aqua-500 transition-all duration-500" style={{ width: isCompleted ? "100%" : "0%" }} />
                    </div>
                  )}
                  <div
                    className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                      isActive
                        ? "bg-brand-600 text-white ring-4 ring-brand-100"
                        : isCompleted
                        ? "bg-aqua-500 text-white"
                        : "border border-ink-200 bg-white text-ink-500"
                    }`}
                  >
                    {isCompleted ? <Check size={16} /> : index + 1}
                  </div>
                  <span className={`mt-2.5 text-center text-xs font-semibold ${isActive ? "text-brand-700" : "text-ink-500"}`}>{label}</span>
                </li>
              );
            })}
          </ol>
        </div>

        {loading ? (
          <div className="card">
            <PageLoader label="Loading…" />
          </div>
        ) : error ? (
          <div className="card p-12 text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-red-50 font-bold text-red-600">!</div>
            <p className="text-sm font-semibold text-ink-700">{error}</p>
          </div>
        ) : (
          renderStep()
        )}
      </div>
    </AppShell>
  );
};

export default EmployeeForm;
