import React, { useState } from "react";

const detailData = [
  {
    id: "bankDetails",
    title: "Bank Details",
    content: (
      <>
        <p><strong className="text-amber-400">Bank:</strong> National Bank</p>
        <p><strong className="text-amber-400">Account Number:</strong> 1234 5678 9012 3456</p>
        <p><strong className="text-amber-400">IFSC Code:</strong> NB00012345</p>
      </>
    ),
  },
  {
    id: "nomineeDetails",
    title: "Nominee Details",
    content: (
      <>
        <p><strong className="text-amber-400">Name:</strong> Jane Doe</p>
        <p><strong className="text-amber-400">Relationship:</strong> Spouse</p>
        <p><strong className="text-amber-400">Contact:</strong> +1 234 567 8901</p>
      </>
    ),
  },
  {
    id: "documentsDetails",
    title: "Documents",
    content: (
      <ul className="space-y-1">
        {["Passport - Verified", "Driving License - Verified", "Employee ID - 945827"].map((doc) => (
          <li key={doc} className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
            {doc}
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "emergencyContactDetails",
    title: "Emergency Contact",
    content: (
      <>
        <p><strong className="text-amber-400">Name:</strong> Mark Smith</p>
        <p><strong className="text-amber-400">Relationship:</strong> Brother</p>
        <p><strong className="text-amber-400">Phone:</strong> +1 987 654 3210</p>
      </>
    ),
  },
  {
    id: "officeDetails",
    title: "Office Details",
    content: (
      <>
        <p><strong className="text-amber-400">Office Location:</strong> New York HQ</p>
        <p><strong className="text-amber-400">Department:</strong> Engineering</p>
        <p><strong className="text-amber-400">Extension:</strong> 4521</p>
      </>
    ),
  },
];

export default function Profile() {
  const [openSection, setOpenSection] = useState<any>(null);

  function toggleSection(id) {
    setOpenSection((prev) => (prev === id ? null : id));
  }

  return (
    <main className="max-w-xs mx-auto h-[600px] w-full bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl flex flex-col select-none overflow-hidden">
      {/* Header */}
      <header className="text-center p-6 border-b border-neutral-800">
        <div className="relative inline-block">
          <img
            src="https://randomuser.me/api/portraits/men/75.jpg"
            alt="User profile"
            className="w-20 h-20 rounded-xl mx-auto border-2 border-amber-400 object-cover"
          />
          <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-2 border-neutral-900 rounded-full" />
        </div>
        <h1 className="mt-3 text-xl font-black text-white tracking-tight">John Doe</h1>
        <p className="mt-1 text-neutral-500 text-sm">Senior Software Engineer</p>
      </header>

      {/* Accordion sections */}
      <section
        aria-label="User detail sections"
        className="flex-1 overflow-y-auto p-4 space-y-2"
      >
        {detailData.map(({ id, title, content }: any) => {
          const isOpen = openSection === id;
          return (
            <article key={id} className="rounded-xl overflow-hidden border border-neutral-800">
              <button
                onClick={() => toggleSection(id)}
                aria-expanded={isOpen}
                aria-controls={id + "Content"}
                className={`w-full flex justify-between items-center px-4 py-3 transition-all focus:outline-none ${
                  isOpen
                    ? "bg-amber-400 text-neutral-900"
                    : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700 hover:text-white"
                }`}
              >
                <span className="text-sm font-bold">{title}</span>
                <svg
                  className={`w-4 h-4 transform transition-transform duration-300 ${isOpen ? "rotate-90" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>

              {isOpen && (
                <div
                  id={id + "Content"}
                  className="bg-neutral-800 border-t border-neutral-700 px-4 py-3 text-neutral-300 text-sm space-y-1.5"
                >
                  {content}
                </div>
              )}
            </article>
          );
        })}
      </section>
    </main>
  );
}