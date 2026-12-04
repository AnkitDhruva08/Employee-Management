import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PersonalInfoForm from "@/features/employees/components/forms/PersonalInfoForm";
import EmergencyContactForm from "@/features/employees/components/forms/EmergencyContactForm";
import NomineeDetailsForm from "@/features/employees/components/forms/NomineeDetailsForm";
import BankDetailsForm from "@/features/employees/components/forms/BankDetailsForm";
import DocumentsUploadForm from "@/features/employees/components/forms/DocumentsUploadForm";
import { fetchUserProfile, fetchDashboardLink, fetchDashboard } from "@/shared/api";
import Header from "@/shared/layouts/Header";
import Sidebar from "@/shared/layouts/Sidebar";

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
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [quickLinks, setQuickLinks] = useState<any[]>([]);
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
      const links = await fetchDashboardLink(token);
      setQuickLinks(links.data || links);

      const dashboard = await fetchDashboard(token);
      setDashboardData(dashboard);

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
     <div className="flex flex-col md:flex-row h-screen bg-gray-100">
      {/* Sidebar Navigation */}
      <Sidebar dashboardData={dashboardData} quickLinks={quickLinks} />

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto text-blue-600">
        <Header className="text-blue-600" title="Employee Workspace" />
        
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          {/* Progress Tracker Card */}
          <div className="bg-white border border-neutral-200 rounded-2xl p-6 mb-6 shadow-sm">
            <div className="flex items-center justify-between relative w-full max-w-3xl mx-auto">
              
              {steps.map((label, index) => {
                const isActive = index === currentStep;
                const isCompleted = index < currentStep;

                return (
                  <div key={index} className="flex flex-col items-center relative z-10 flex-1">
                    {/* Circle Node */}
                    <div
                      className={`w-9 h-9 flex items-center justify-center rounded-xl text-xs font-bold transition-all duration-300 shadow-sm ${
                        isActive
                          ? "bg-blue-600 text-white ring-4 ring-blue-50"
                          : isCompleted
                          ? "bg-emerald-500 text-white"
                          : "bg-white border border-neutral-200 text-neutral-400"
                      }`}
                    >
                      {isCompleted ? "✓" : index + 1}
                    </div>

                    {/* Meta Label */}
                    <span
                      className={`mt-2.5 text-[11px] font-bold uppercase tracking-wider transition-colors duration-200 ${
                        isActive ? "text-blue-600" : "text-neutral-400"
                      }`}
                    >
                      {label}
                    </span>

                    {/* Connecting Track Line */}
                    {index < steps.length - 1 && (
                      <div className="absolute left-[50%] right-[-50%] top-4.5 h-[2px] bg-neutral-100 -z-10 pointer-events-none">
                        <div
                          className="h-full bg-blue-600 transition-all duration-500"
                          style={{ width: currentStep > index ? "100%" : "0%" }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
              
            </div>
          </div>

          {/* Form Content Mount View */}
          <div className="transition-all duration-300">
            {loading ? (
              <div className="bg-white border border-neutral-200 rounded-2xl p-16 flex flex-col items-center justify-center shadow-sm">
                <div className="w-9 h-9 rounded-full border-2 border-neutral-200 border-t-blue-600 animate-spin" />
                <p className="mt-3 text-xs font-bold text-neutral-400 uppercase tracking-widest">Initialising Step View...</p>
              </div>
            ) : error ? (
              <div className="bg-white border border-red-100 rounded-2xl p-12 text-center shadow-sm">
                <div className="w-10 h-10 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-3 font-bold">!</div>
                <p className="text-sm font-semibold text-neutral-700">{error}</p>
              </div>
            ) : (
              <div className="">
                {renderStep()}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

export default EmployeeForm;