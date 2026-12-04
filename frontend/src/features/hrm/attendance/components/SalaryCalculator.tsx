// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useEffect, useState } from "react";
import { Card, EmptyState } from "@/shared/components/ui";
import { Wallet, Download, FileText } from "lucide-react";

const XLSX = {
  utils: {
    json_to_sheet: (data) => {
      console.log("Mock XLSX json_to_sheet", data);
      return {};
    },
    book_new: () => {
      console.log("Mock XLSX book_new");
      return {};
    },
    book_append_sheet: (workbook, sheet, name) => {
      console.log("Mock XLSX book_append_sheet", name);
    },
  },
  write: (workbook, options) => {
    console.log("Mock XLSX write", options);
    return new ArrayBuffer(0);
  },
};
const saveAs = (blob, filename) => {
  alert(`File saved as: ${filename}`);
  console.log("Mock saveAs", filename);
};

const jsPDF = function () {
  this.text = (txt, x, y) => console.log(`PDF Text: ${txt} at (${x},${y})`);
  this.autoTable = (options) => console.log("PDF Table options:", options);
  this.save = (filename) => alert(`PDF saved as: ${filename}`);
  this.addPage = () => console.log("PDF Add Page");
  this.setFontSize = (size) => console.log(`PDF Font Size: ${size}`);
  this.setTextColor = (r, g, b) =>
    console.log(`PDF Text Color: ${r},${g},${b}`);
};

const SalaryCalculator = ({
  attendanceRecords,
  employees,
  selectedMonth,
  selectedYear,
}: any) => {
  const formatTime = (datetime) => {
    return datetime
      ? new Date(datetime).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })
      : "N/A";
  };

  const calculateDuration = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return "0.00";

    const inTime = new Date(checkIn).getTime();
    const outTime = new Date(checkOut).getTime();
    const durationMs = outTime - inTime;

    if (durationMs < 0) return "0.00";

    const hours = durationMs / (1000 * 60 * 60);
    return hours.toFixed(2);
  };

  const calculateSalaries = () => {
    const monthlyHours: Record<string, any> = {};

    employees.forEach((emp) => {
      // Ensure employee has a numeric hourlyRate, default to 0 if not present
      monthlyHours[emp.id] = {
        totalHours: 0,
        employee: { ...emp, hourlyRate: emp.hourlyRate || 0 },
      };
    });

    attendanceRecords.forEach((record) => {
      // Filter records for the selected month and year
      const recordDate = new Date(record.date);
      if (
        recordDate.getMonth() + 1 === selectedMonth &&
        recordDate.getFullYear() === selectedYear
      ) {
        if (monthlyHours[record.employee_id]) {
          // Use employee_id from attendance record
          monthlyHours[record.employee_id].totalHours +=
            record.total_duration_hours || 0;
        }
      }
    });

    return Object.values(monthlyHours).map((data) => ({
      ...data.employee,
      totalMonthlyHours: parseFloat(data.totalHours.toFixed(2)), // Round to 2 decimal places
      monthlySalary: (data.totalHours * data.employee.hourlyRate).toFixed(2),
    }));
  };

  const calculatedSalaries = calculateSalaries();

  // Handle Export All Salaries to PDF
  const handleExportAllSalariesPDF = () => {
    const doc = new jsPDF();
    const monthName = new Date(
      selectedYear,
      selectedMonth - 1,
      1
    ).toLocaleString("en-US", { month: "long", year: "numeric" });

    doc.setFontSize(16);
    doc.setTextColor(52, 58, 64); // Dark Gray
    doc.text(`Monthly Salary Overview - ${monthName}`, 14, 20);

    const tableData = calculatedSalaries.map((salary) => [
      salary.username, // Use username
      `$${salary.hourlyRate}/hr`,
      `${salary.totalMonthlyHours} hrs`,
      `$${salary.monthlySalary}`,
    ]);

    doc.autoTable({
      startY: 30,
      head: [
        ["Employee", "Hourly Rate", "Total Hours (Month)", "Calculated Salary"],
      ],
      body: tableData,
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: {
        fillColor: [47, 68, 242],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      }, // Tailwind purple-700
      bodyStyles: { textColor: [50, 50, 50] },
      columnStyles: {
        0: { cellWidth: 50 },
        1: { cellWidth: 35 },
        2: { cellWidth: 45 },
        3: { cellWidth: 40 },
      },
    });

    doc.save(`Monthly_Salary_Overview_${selectedMonth}-${selectedYear}.pdf`);
  };

  // Handle Export Individual Salary Slip to PDF
  const handleExportIndividualSalarySlipPDF = (employeeSalaryData) => {
    const doc = new jsPDF();
    const monthName = new Date(
      selectedYear,
      selectedMonth - 1,
      1
    ).toLocaleString("en-US", { month: "long", year: "numeric" });

    // Header
    doc.setFontSize(22);
    doc.setTextColor(47, 68, 242); // Brand
    doc.text("Salary Slip", 14, 20);

    doc.setFontSize(12);
    doc.setTextColor(50, 50, 50); // Darker gray
    doc.text(`For: ${employeeSalaryData.username}`, 14, 30);
    doc.text(`Month: ${monthName}`, 14, 37);

    // Employee & Salary Summary
    doc.setFontSize(14);
    doc.setTextColor(35, 45, 136); // Brand 900
    doc.text("Summary", 14, 50);
    doc.autoTable({
      startY: 55,
      head: [["Metric", "Value"]],
      body: [
        ["Hourly Rate", `$${employeeSalaryData.hourlyRate}/hr`],
        ["Total Hours Worked", `${employeeSalaryData.totalMonthlyHours} hrs`],
        ["Calculated Gross Salary", `$${employeeSalaryData.monthlySalary}`],
        // You can add more salary components here (e.g., deductions, bonuses)
      ],
      theme: "grid",
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: {
        fillColor: [47, 68, 242],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      }, // Light Indigo
      bodyStyles: { textColor: [50, 50, 50] },
      columnStyles: { 0: { fontStyle: "bold" } },
    });

    // Daily Attendance Details for the slip
    const employeeDailyRecords = attendanceRecords
      .filter(
        (record) =>
          String(record.employee_id) === String(employeeSalaryData.id) &&
          new Date(record.date).getMonth() + 1 === selectedMonth &&
          new Date(record.date).getFullYear() === selectedYear
      )
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    if (employeeDailyRecords.length > 0) {
      doc.setFontSize(14);
      doc.setTextColor(35, 45, 136);
      doc.text(
        "Daily Attendance Details",
        14,
        doc.autoTable.previous.finalY + 10
      );

      const dailyTableData = employeeDailyRecords.map((record) => [
        record.date,
        formatTime(record.first_check_in),
        record.last_check_out ? formatTime(record.last_check_out) : "N/A",
        record.total_duration_hours
          ? record.total_duration_hours.toFixed(2)
          : "0.00",
        record.status,
      ]);

      doc.autoTable({
        startY: doc.autoTable.previous.finalY + 15,
        head: [["Date", "Check-In", "Check-Out", "Hours", "Status"]],
        body: dailyTableData,
        theme: "grid",
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: {
          fillColor: [14, 174, 179],
          textColor: [255, 255, 255],
          fontStyle: "bold",
        }, // Blue
        bodyStyles: { textColor: [50, 50, 50] },
      });
    } else {
      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text(
        "No detailed attendance records found for this month.",
        14,
        doc.autoTable.previous.finalY + 15
      );
    }

    doc.save(
      `${employeeSalaryData.username}_Salary_Slip_${selectedMonth}-${selectedYear}.pdf`
    );
  };

  // Display message if no salary data is available
  if (
    calculatedSalaries.length === 0 ||
    calculatedSalaries.every((s) => s.totalMonthlyHours === 0)
  ) {
    return (
      <Card className="mb-8">
        <EmptyState
          icon={Wallet}
          title="No salary data available for this month"
          description="Ensure attendance records exist and are filtered for the selected period."
        />
      </Card>
    );
  }

  return (
    <Card
      title="Monthly salary overview"
      className="mb-8"
      bodyClassName="p-0"
      actions={
        <button onClick={handleExportAllSalariesPDF} className="btn-secondary btn-sm">
          <Download className="h-3.5 w-3.5" />
          Export all salaries (PDF)
        </button>
      }
    >
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Employee</th>
              <th scope="col">Hourly rate</th>
              <th scope="col">Total hours (month)</th>
              <th scope="col">Calculated salary</th>
              <th scope="col" className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {calculatedSalaries.map((salary) => (
              <tr key={salary.id}>
                <td className="whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <img
                      className="h-9 w-9 rounded-full border border-ink-200 object-cover"
                      src={
                        salary.avatar ||
                        `https://placehold.co/40x40/2F44F2/FFFFFF?text=${salary.username?.substring(0, 2)}`
                      }
                      alt={salary.username}
                    />
                    <span className="font-semibold text-ink-900">{salary.username}</span>
                  </div>
                </td>
                <td className="whitespace-nowrap">${salary.hourlyRate}/hr</td>
                <td className="whitespace-nowrap">
                  <span className="badge-brand">{salary.totalMonthlyHours} hrs</span>
                </td>
                <td className="whitespace-nowrap font-semibold text-ink-900">${salary.monthlySalary}</td>
                <td className="whitespace-nowrap text-center">
                  <button onClick={() => handleExportIndividualSalarySlipPDF(salary)} className="btn-secondary btn-sm">
                    <FileText className="h-3.5 w-3.5" />
                    Slip
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default SalaryCalculator;
