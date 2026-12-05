import React, { useState } from "react";
import { ChevronRight } from "lucide-react";
import AppShell from "@/shared/layouts/AppShell";
import { PageHeader } from "@/shared/components/ui";

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
    <span className="text-ink-500">{label}</span>
    <span className="font-semibold text-ink-800">{value}</span>
  </div>
);

const detailData = [
  {
    id: "bankDetails",
    title: "Bank Details",
    content: (
      <>
        <Row label="Bank" value="National Bank" />
        <Row label="Account Number" value="1234 5678 9012 3456" />
        <Row label="IFSC Code" value="NB00012345" />
      </>
    ),
  },
  {
    id: "nomineeDetails",
    title: "Nominee Details",
    content: (
      <>
        <Row label="Name" value="Jane Doe" />
        <Row label="Relationship" value="Spouse" />
        <Row label="Contact" value="+1 234 567 8901" />
      </>
    ),
  },
  {
    id: "documentsDetails",
    title: "Documents",
    content: (
      <ul className="space-y-2 py-2.5 text-sm text-ink-700">
        {["Passport - Verified", "Driving License - Verified", "Employee ID - 945827"].map((doc) => (
          <li key={doc} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-aqua-500" />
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
        <Row label="Name" value="Mark Smith" />
        <Row label="Relationship" value="Brother" />
        <Row label="Phone" value="+1 987 654 3210" />
      </>
    ),
  },
  {
    id: "officeDetails",
    title: "Office Details",
    content: (
      <>
        <Row label="Office Location" value="New York HQ" />
        <Row label="Department" value="Engineering" />
        <Row label="Extension" value="4521" />
      </>
    ),
  },
];

export default function Profile() {
  const [openSection, setOpenSection] = useState<string | null>(null);

  function toggleSection(id: string) {
    setOpenSection((prev) => (prev === id ? null : id));
  }

  return (
    <AppShell title="Profile">
      <PageHeader eyebrow="People" title="Profile" description="A quick overview of employee records." />

      <div className="mx-auto max-w-xl space-y-6">
        <div className="card flex items-center gap-4 p-6">
          <div className="relative shrink-0">
            <img
              src="https://randomuser.me/api/portraits/men/75.jpg"
              alt="User profile"
              className="h-20 w-20 rounded-2xl object-cover ring-4 ring-brand-50"
            />
            <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-500" />
          </div>
          <div>
            <h3 className="text-xl font-bold tracking-tight text-ink-900">John Doe</h3>
            <p className="mt-0.5 text-sm text-ink-500">Senior Software Engineer</p>
          </div>
        </div>

        <section aria-label="User detail sections" className="space-y-3">
          {detailData.map(({ id, title, content }) => {
            const isOpen = openSection === id;
            return (
              <article key={id} className="card overflow-hidden">
                <button
                  onClick={() => toggleSection(id)}
                  aria-expanded={isOpen}
                  aria-controls={id + "Content"}
                  className={`flex w-full items-center justify-between px-5 py-3.5 text-left transition ${
                    isOpen ? "bg-brand-50 text-brand-700" : "text-ink-800 hover:bg-ink-50"
                  }`}
                >
                  <span className="text-sm font-semibold">{title}</span>
                  <ChevronRight className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`} />
                </button>
                {isOpen && (
                  <div id={id + "Content"} className="divide-y divide-ink-100 border-t border-ink-100 px-5">
                    {content}
                  </div>
                )}
              </article>
            );
          })}
        </section>
      </div>
    </AppShell>
  );
}
