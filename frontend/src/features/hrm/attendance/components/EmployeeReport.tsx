// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
import React, { useEffect, useState } from "react";
import { Card, StatCard, EmptyState } from "@/shared/components/ui";
import { ClipboardList, UserSearch, CalendarCheck, Clock, Timer, Wallet, Download, FileText } from "lucide-react";
// Removed Swal, XLSX, jsPDF, react-select imports for standalone compilation
// If you want Excel/PDF export or SweetAlerts, ensure these libraries are installed
// and their import paths are correct in your actual project.

// Mocking external libraries for compilation purposes
const XLSX = {
  utils: {
    json_to_sheet: () => ({}),
    book_new: () => ({}),
    book_append_sheet: () => ({}),
  },
  write: () => new ArrayBuffer(0),
};
const saveAs = () => alert("File-saver not available in this preview.");
const jsPDF = function() {
  this.text = (txt, x, y) => console.log(`PDF Text: ${txt} at (${x},${y})`);
  this.autoTable = (options) => console.log("PDF Table options:", options);
  this.save = (filename) => alert(`PDF saved as: ${filename}`);
};

// Mock CompanyLogo, assuming it's part of the parent layout and not directly in EmployeeReport
// If this component were stand-alone, you'd need a proper CompanyLogo import.
const CompanyLogo = ({ companyName, logoPath }: any) => (
  <div className="text-center">
    <img src={logoPath} alt="Company Logo" className="mx-auto h-12 w-auto mb-2 rounded-full" />
    <h1 className="text-xl font-bold">{companyName}</h1>
  </div>
);


const EmployeeReport = ({ employees, attendanceRecords, selectedMonth, selectedYear }: any) => {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');

  // Function to format time for display
  const formatTime = (datetime) => {
    return datetime
      ? new Date(datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })
      : 'N/A';
  };

  useEffect(() => {
    // Set the first employee as default if no employee is selected
    if (employees.length > 0 && (!selectedEmployeeId || !employees.some(emp => emp.id === selectedEmployeeId))) {
      setSelectedEmployeeId(employees[0].id);
    }
  }, [employees, selectedEmployeeId]);

  // Handle case where no employee data is available
  if (employees.length === 0) {
    return (
      <Card>
        <EmptyState icon={ClipboardList} title="No employee data available to generate reports" description="Please ensure employee data is loaded." />
      </Card>
    );
  }

  // Find the currently selected employee
  const employee = employees.find(emp => String(emp.id) === String(selectedEmployeeId));

  // Filter attendance records for the selected employee, month, and year
  const filteredRecords = attendanceRecords.filter(record =>
    String(record.employee_id) === String(selectedEmployeeId) &&
    new Date(record.date).getMonth() + 1 === selectedMonth &&
    new Date(record.date).getFullYear() === selectedYear
  );

  // Calculate report metrics
  const totalMonthlyHours = filteredRecords.reduce((sum, record) => sum + (record.total_duration_hours || 0), 0);
  const monthlySalary = employee && employee.hourlyRate ? (totalMonthlyHours * employee.hourlyRate).toFixed(2) : '0.00';
  const totalWorkingDays = filteredRecords.filter(record => record.status === "Present").length; // Count only 'Present' days
  const avgDailyHours = totalWorkingDays > 0 ? (totalMonthlyHours / totalWorkingDays).toFixed(1) : '0.0';

  // Handle export to Excel
  const handleExportExcel = () => {
    if (!employee) {
      alert("Please select an employee to export the report.");
      return;
    }

    const formattedData = filteredRecords.map((record, index) => ({
      "Sr No.": index + 1,
      Date: record.date || "",
      "First Check-In": record.first_check_in ? formatTime(record.first_check_in) : "",
      "Last Check-Out": record.last_check_out ? formatTime(record.last_check_out) : "",
      "Hours Spent": record.total_duration_hours || "0.00",
      Status: record.status || "",
    }));

    const worksheet = XLSX.utils.json_to_sheet([
      { "Employee Name": employee.username },
      { "Reporting Month": new Date(selectedYear, selectedMonth - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' }) },
      {}, // Empty row for spacing
      { "Total Working Days": totalWorkingDays, "Total Hours Spent": totalMonthlyHours.toFixed(2), "Average Daily Hours": avgDailyHours, "Calculated Monthly Salary": `$${monthlySalary}` },
      {}, // Empty row for spacing
      ...formattedData
    ]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, `${employee.username} Report`);

    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, `${employee.username}_Attendance_Report_${selectedMonth}-${selectedYear}.xlsx`);
  };

  // Handle export to PDF
  const handleExportPDF = () => {
    if (!employee) {
      alert("Please select an employee to export the report.");
      return;
    }

    const doc = new jsPDF();
    doc.text(`Employee Performance Report - ${employee.username}`, 14, 15);
    doc.text(`Month: ${new Date(selectedYear, selectedMonth - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' })}`, 14, 22);

    doc.autoTable({
      startY: 30,
      head: [['Metric', 'Value']],
      body: [
        ['Total Working Days', totalWorkingDays],
        ['Total Hours Spent', `${totalMonthlyHours.toFixed(2)} hrs`],
        ['Average Daily Hours', `${avgDailyHours} hrs`],
        ['Calculated Monthly Salary', `$${monthlySalary}`],
      ],
      theme: 'grid',
      styles: { fontSize: 10, cellPadding: 3 },
      headStyles: { fillColor: [47, 68, 242], textColor: [255, 255, 255], fontStyle: 'bold' },
      bodyStyles: { textColor: [50, 50, 50] },
    });

    const tableY = doc.autoTable.previous.finalY + 10;
    doc.text('Daily Attendance Details', 14, tableY);

    const dailyTableData = filteredRecords
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(record => [
        record.date,
        formatTime(record.first_check_in),
        formatTime(record.last_check_out),
        record.total_duration_hours ? record.total_duration_hours.toFixed(2) : '0.00',
        record.status
      ]);

    doc.autoTable({
      startY: tableY + 7,
      head: [['Date', 'Check-In', 'Check-Out', 'Hours', 'Status']],
      body: dailyTableData,
      theme: 'grid',
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [14, 174, 179], textColor: [255, 255, 255], fontStyle: 'bold' },
      bodyStyles: { textColor: [50, 50, 50] },
    });

    doc.save(`${employee.username}_Performance_Report_${selectedMonth}-${selectedYear}.pdf`);
  };


  const monthLabel = new Date(selectedYear, selectedMonth - 1, 1).toLocaleString("en-US", { month: "long", year: "numeric" });

  return (
    <Card
      title="Employee performance report"
      description={employee ? `${employee.username} · ${monthLabel}` : undefined}
      className="mb-8"
      actions={
        <>
          <button onClick={handleExportExcel} className="btn-secondary btn-sm">
            <Download className="h-3.5 w-3.5" />
            Export Excel
          </button>
          <button onClick={handleExportPDF} className="btn-secondary btn-sm">
            <FileText className="h-3.5 w-3.5" />
            Export PDF
          </button>
        </>
      }
    >
      <div className="mb-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <label htmlFor="employee-select" className="form-label !mb-0 whitespace-nowrap">Select employee</label>
        <select
          id="employee-select"
          className="form-input sm:w-64"
          value={selectedEmployeeId}
          onChange={(e) => setSelectedEmployeeId(e.target.value)}
        >
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>{emp.username}</option>
          ))}
        </select>
      </div>

      {!employee ? (
        <EmptyState icon={UserSearch} title="Select an employee" description="Choose an employee to view their detailed report." />
      ) : (
        <div className="w-full">
          <div className="mb-6 flex items-center gap-4 rounded-xl border border-ink-200/80 bg-ink-50 p-4">
            <img
              className="h-14 w-14 rounded-full border-2 border-white object-cover shadow-card"
              src={employee.avatar}
              alt={employee.username}
              onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/60x60/2F44F2/FFFFFF?text=${employee.username.substring(0, 2)}`; }}
            />
            <div>
              <h3 className="text-base font-semibold text-ink-900">{employee.username}</h3>
              <p className="text-sm text-ink-500">Hourly rate: ${employee.hourlyRate}/hr</p>
            </div>
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total working days" value={totalWorkingDays} icon={CalendarCheck} tone="brand" />
            <StatCard label="Total hours spent" value={`${totalMonthlyHours.toFixed(2)} hrs`} icon={Clock} tone="green" />
            <StatCard label="Average daily hours" value={`${avgDailyHours} hrs`} icon={Timer} tone="amber" />
            <StatCard label="Calculated monthly salary" value={`$${monthlySalary}`} icon={Wallet} tone="violet" />
          </div>

          <h4 className="mb-3 text-sm font-semibold text-ink-900">Daily attendance details</h4>
          {filteredRecords.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-ink-200/80">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Check-in</th>
                    <th>Check-out</th>
                    <th>Hours</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords
                    .sort((a, b) => new Date(a.date) - new Date(b.date))
                    .map((record) => (
                      <tr key={record.attendance_id}>
                        <td className="whitespace-nowrap">{record.date}</td>
                        <td className="whitespace-nowrap">{formatTime(record.first_check_in)}</td>
                        <td className="whitespace-nowrap">{record.last_check_out ? formatTime(record.last_check_out) : "N/A"}</td>
                        <td className="whitespace-nowrap">{record.total_duration_hours ? record.total_duration_hours.toFixed(2) : "0.00"}</td>
                        <td className="whitespace-nowrap">
                          <span className={record.status === "Present" ? "badge-green" : record.status === "Absent" ? "badge-red" : "badge-slate"}>
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="py-4 text-center text-sm text-ink-500">No detailed attendance records found for this employee and month.</p>
          )}
        </div>
      )}
    </Card>
  );
};

export default EmployeeReport;
