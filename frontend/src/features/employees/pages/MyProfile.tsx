import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { fetchUserProfile } from "@/shared/api";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader, Card, Tabs, PageLoader } from "@/shared/components/ui";
import UploadImageModal from "@/shared/components/files/UploadProfileImage";
import {
  MapPin,
  Building,
  Globe,
  Hash,
  Flag,
  Edit,
  Camera,
  Phone,
  Mail,
} from "lucide-react";

import { BACKEND_URL } from "@/config";

export default function UserProfilePage() {
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [tab, setTab] = useState<"overview" | "work" | "contacts">("overview");
  const [roleName, setRoleName] = useState("");
  const token = localStorage.getItem("token");
  const roleId = parseInt(localStorage.getItem("role_id"));
  const isCompany = localStorage.getItem("is_company") === "true";
  const isSuperUser = localStorage.getItem("is_superuser") === "true";
  const navigate = useNavigate();

  // Helper function to construct full image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null;
    
    // If it's already a full URL, return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    // If it's a relative path, construct the full URL
    // Adjust the base URL according to your API server
    const baseUrl =  `${BACKEND_URL}`;
    return `${baseUrl}${imagePath}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileData = await fetchUserProfile(token);
        setUserProfile(profileData.data || profileData);
        setRoleName(profileData.role_name);
        setLoading(false);
      } catch (err) {
        setError("Failed to fetch profile. Please try again or log in.");
        setLoading(false);
        navigate("/login");
      }
    };

    fetchData();
  }, [token, navigate]);

  // Derived state for display
  let displayImageUrl = null;
  let firstLetter = "U";
  let profileName = "Loading...";
  let profileRole = "";
  let contactNumber = "";
  let primaryEmail = "";

  if (userProfile) {
    if (isCompany) {
      // Company case
      const rawPath = userProfile?.profile_image;

      if (rawPath) {
        displayImageUrl = getImageUrl(rawPath);
      }

      profileName = userProfile.company_name || "Company";
      profileRole = "Company Account";
      contactNumber = userProfile.contact_number || "";
      primaryEmail = userProfile.email || "";
      firstLetter = profileName.charAt(0)?.toUpperCase() || "C";
    } else {
      // Employee case
      const rawPath =
        userProfile.employee?.profile_image ||
        userProfile.profile_image;

      if (rawPath) {
        displayImageUrl = getImageUrl(rawPath);
      }

      profileName = `${
        userProfile.employee?.first_name || userProfile.first_name || ""
      } ${
        userProfile.employee?.last_name || userProfile.last_name || ""
      }`.trim();

      profileRole =
        userProfile.role_name || userProfile.employee?.role_name || "";
      contactNumber =
        userProfile.employee?.contact_number ||
        userProfile.contact_number ||
        "";
      primaryEmail =
        userProfile.employee?.company_email ||
        userProfile.employee?.personal_email ||
        userProfile.company_email ||
        userProfile.personal_email ||
        "";

      firstLetter = profileName.charAt(0)?.toUpperCase() || "U";
    }
  }

  // Handle double-click on profile image/placeholder
  const handleProfileImageClick = () => {
    setShowImageModal(true);
  };

  // Handle image load error
  const handleImageError = (e) => {
    console.error('Image failed to load:', e.target.src);
    e.target.style.display = 'none';
    // Show the fallback letter instead
    e.target.nextElementSibling?.style.setProperty('display', 'flex', 'important');
  };


  if (loading) {
    return (
      <AppShell title="Profile">
        <PageLoader label="Loading your profile…" />
      </AppShell>
    );
  }

  if (error || !userProfile) {
    return (
      <AppShell title="Profile">
        <div className="card mx-auto max-w-md p-10 text-center">
          <p className="text-lg font-semibold text-ink-900">Something went wrong</p>
          <p className="mt-1 text-sm text-ink-500">{error}</p>
          <button onClick={() => navigate("/login")} className="btn-primary mt-6">
            Go to login
          </button>
        </div>
      </AppShell>
    );
  }

  const { employee, emergency_contacts } = userProfile;
  const showEmployee = !isCompany && roleId;

  const Item = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div>
      <dt className="text-xs font-medium text-ink-500">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-ink-800">{children}</dd>
    </div>
  );
  const link = (href: string, text: string) => (
    <a href={href} className="link">{text}</a>
  );

  const tabs: { id: "overview" | "work" | "contacts"; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "work", label: isCompany ? "Company" : "Work" },
    ...(showEmployee ? [{ id: "contacts" as const, label: "Emergency contacts" }] : []),
  ];

  return (
    <AppShell title={isCompany ? "Company profile" : "My profile"}>
      <PageHeader
        eyebrow="Account"
        title={isCompany ? "Company profile" : "My profile"}
        description="Your account details and contact information."
        actions={
          showEmployee ? (
            <Link to={`/employee-form/${employee?.id}`} className="btn-primary">
              <Edit size={15} /> Update profile
            </Link>
          ) : undefined
        }
      />

      <div className="space-y-6">
        {/* Profile header card */}
        <div className="card overflow-hidden">
          <div className="flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center">
            <div
              onClick={handleProfileImageClick}
              className={`group relative h-24 w-24 shrink-0 cursor-pointer overflow-hidden ring-4 ring-white shadow-card ${isCompany ? "rounded-2xl" : "rounded-full"}`}
            >
              {displayImageUrl ? (
                <img src={displayImageUrl} alt={isCompany ? "Company Logo" : "Profile"} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-brand-gradient text-3xl font-bold text-white">
                  {firstLetter}
                </div>
              )}
              <div className="absolute inset-0 flex items-center justify-center bg-ink-950/50 opacity-0 transition-opacity group-hover:opacity-100">
                <Camera size={22} className="text-white" />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-bold tracking-tight text-ink-900">{profileName}</h3>
              {profileRole && <p className="mt-0.5 text-sm font-semibold text-brand-700">{profileRole}</p>}
              <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-medium text-ink-600">
                {contactNumber && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-100 px-2.5 py-1"><Phone size={12} />{contactNumber}</span>
                )}
                {primaryEmail && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-100 px-2.5 py-1"><Mail size={12} />{primaryEmail}</span>
                )}
              </div>
            </div>
            <button type="button" onClick={handleProfileImageClick} className="btn-secondary btn-sm">
              <Camera size={14} /> {isCompany ? "Update logo" : "Update picture"}
            </button>
          </div>
          <div className="border-t border-ink-100 px-3">
            <Tabs items={tabs} value={tab} onChange={(t) => setTab(t as typeof tab)} className="border-b-0" />
          </div>
        </div>

        {tab === "overview" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <Card title="Contact information">
              <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {!isCompany && employee?.contact_number && <Item label="Phone">{link(`tel:${employee.contact_number}`, employee.contact_number)}</Item>}
                {!isCompany && employee?.company_email && <Item label="Company email">{link(`mailto:${employee.company_email}`, employee.company_email)}</Item>}
                {!isCompany && employee?.personal_email && <Item label="Personal email">{link(`mailto:${employee.personal_email}`, employee.personal_email)}</Item>}
                {isCompany && userProfile?.contact_number && <Item label="Phone">{link(`tel:${userProfile.contact_number}`, userProfile.contact_number)}</Item>}
                {isCompany && userProfile?.email && <Item label="Company email">{link(`mailto:${userProfile.email}`, userProfile.email)}</Item>}
              </dl>
            </Card>

            {showEmployee && (
              <Card title="Basic information">
                <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {employee?.gender && <Item label="Gender">{employee.gender}</Item>}
                  {employee?.date_of_birth && <Item label="Date of birth">{employee.date_of_birth}</Item>}
                  {employee?.marital_status && <Item label="Marital status">{employee.marital_status}</Item>}
                  {employee?.nationality && <Item label="Nationality">{employee.nationality}</Item>}
                </dl>
              </Card>
            )}
          </div>
        )}

        {tab === "work" && showEmployee && employee && (
          <Card title="Work details">
            <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Item label="Designation">{employee.designation || "N/A"}</Item>
              <Item label="Role">{employee.role_name || "N/A"}</Item>
              <Item label="Reporting to">{employee.reporting_to || "N/A"}</Item>
              <Item label="Joined">{employee.date_of_joining || "N/A"}</Item>
              <Item label="Probation ends">{employee.probation_end || "N/A"}</Item>
              {employee.date_of_leaving && <Item label="Left">{employee.date_of_leaving}</Item>}
            </dl>
          </Card>
        )}

        {tab === "work" && isCompany && (
          <Card title="Company details">
            <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Item label="Team size">{userProfile?.team_size || "N/A"}</Item>
              <Item label="Street">{userProfile?.street_address || "N/A"}</Item>
              <Item label="City">{userProfile?.city || "N/A"}</Item>
              <Item label="State / Province">{userProfile?.state_province || "N/A"}</Item>
              <Item label="Zip code">{userProfile?.zip_code || "N/A"}</Item>
              <Item label="Country">{userProfile?.country || "N/A"}</Item>
            </dl>
          </Card>
        )}

        {tab === "contacts" && showEmployee && (
          <Card title="Emergency contacts">
            {emergency_contacts?.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {emergency_contacts.map((c, i) => (
                  <div key={i} className="rounded-xl border border-ink-100 bg-ink-50 p-4">
                    <p className="text-sm font-semibold text-ink-900">{c.emergency_name}</p>
                    <p className="text-xs text-ink-500">{c.emergency_relation}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-brand-700"><Phone size={13} />{c.emergency_contact}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-500">No emergency contacts listed.</p>
            )}
          </Card>
        )}
      </div>

      {showImageModal && (
        <UploadImageModal
          isOpen={showImageModal}
          onClose={() => setShowImageModal(false)}
          onUploadSuccess={async () => {
            setShowImageModal(false);
            try {
              const profileData = await fetchUserProfile(token);
              setUserProfile(profileData.data || profileData);
            } catch (err) {
              setError("Failed to re-fetch profile after image upload.");
            }
          }}
          uploadFor={isCompany ? "company" : "employee"}
        />
      )}
    </AppShell>
  );
}
