// components/CompanyLogo.jsx
import React from "react";

import { BACKEND_URL } from "@/config";

const CompanyLogo = ({ logoPath }: any) => {
  const logoUrl = logoPath
    ? logoPath.startsWith("http")
      ? logoPath
      : `${BACKEND_URL}/${logoPath.startsWith("media/") ? "" : "media/"}${logoPath}`
    : "https://placehold.co/144x144/e1e5ef/6a728b?text=Logo";

  return (
    <div className="flex items-center space-x-4 mb-6">
      <img
        src={logoUrl}
        style={{ width: "9rem", height: "9rem" }}
        className="rounded-full object-cover border-4 border-white shadow-card ring-2 ring-brand-500"
      />
   
    </div>
  );
};

export default CompanyLogo;
