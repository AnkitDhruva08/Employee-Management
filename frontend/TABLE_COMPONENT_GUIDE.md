## Reusable Table Component Documentation

### Component Location
`src/components/table/Table.jsx`

---

## How to Use the Table Component

### Basic Props

```javascript
<Table
  columns={columns}              // Array of column configurations
  data={data}                    // Array of data rows
  currentPage={currentPage}      // Current page number
  totalPages={totalPages}        // Total pages
  onPageChange={setCurrentPage}  // Pagination handler
  actions={actions}              // Action buttons (optional)
  itemsPerPage={5}               // Items per page
  emptyMessage="No records"      // Empty state message
  loading={false}                // Loading state
/>
```

---

## Column Configuration

Each column needs a configuration object:

```javascript
const columns = [
  {
    key: "username",              // Data field key
    label: "Employee Name",        // Header label
    render: (row, value) => value, // Custom render (optional)
    width: "200px",                // Custom width (optional)
    align: "center"                // Text alignment (optional)
  }
];
```

### Example: Status Badge Render

```javascript
{
  key: "role_name",
  label: "Role",
  render: (row) => (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[13px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
      {row.role_name}
    </span>
  )
}
```

---

## Action Buttons Configuration

Define action buttons to show in the Actions column:

```javascript
const actions = [
  {
    label: "View",                      // Button title
    icon: <Eye size={13} />,            // Lucide icon
    link: (row) => `/view/${row.id}`,   // Link URL (optional)
    className: "..."                    // Custom styles (optional)
  },
  {
    label: "Edit",
    icon: <Pencil size={13} />,
    onClick: (row) => handleEdit(row),  // Click handler (optional)
    className: "..."
  }
];
```

**Note:** Use either `link` (for Link components) or `onClick` (for button actions).

---

## Complete Example: Employee Table

```javascript
import React, { useState, useEffect } from "react";
import { Eye, Pencil } from "lucide-react";
import Table from "../components/table/Table";

const EmployeeTable = () => {
  const [employees, setEmployees] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);

  // Fetch data
  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/employees");
      const data = await res.json();
      setEmployees(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Column configuration
  const columns = [
    { key: "username", label: "Name" },
    { key: "email", label: "Email" },
    {
      key: "role",
      label: "Role",
      render: (row) => (
        <span className="px-2 py-1 bg-blue-50 rounded text-blue-700">
          {row.role}
        </span>
      )
    },
    { key: "department", label: "Department" },
  ];

  // Actions configuration
  const actions = [
    {
      label: "View",
      icon: <Eye size={13} />,
      link: (row) => `/employees/${row.id}`
    },
    {
      label: "Edit",
      icon: <Pencil size={13} />,
      link: (row) => `/employees/${row.id}/edit`
    }
  ];

  const itemsPerPage = 5;
  const totalPages = Math.ceil(employees.length / itemsPerPage);
  const currentData = employees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div>
      <Table
        columns={columns}
        data={currentData}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        actions={actions}
        itemsPerPage={itemsPerPage}
        emptyMessage="No employees found"
        loading={loading}
      />
    </div>
  );
};

export default EmployeeTable;
```

---

## Use Cases

### 1. Projects Table
```javascript
const projectColumns = [
  { key: "project_name", label: "Project" },
  { key: "manager", label: "Manager" },
  { key: "team_size", label: "Team Size" },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <span className={`px-2 py-1 rounded ${
        row.status === 'active' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
      }`}>
        {row.status}
      </span>
    )
  }
];
```

### 2. Tasks Table
```javascript
const taskColumns = [
  { key: "task_name", label: "Task" },
  { key: "assigned_to", label: "Assigned To" },
  { key: "priority", label: "Priority" },
  {
    key: "progress",
    label: "Progress",
    render: (row) => (
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-blue-600 h-2 rounded-full"
          style={{ width: `${row.progress}%` }}
        />
      </div>
    )
  }
];
```

### 3. Attendance Table
```javascript
const attendanceColumns = [
  { key: "employee_name", label: "Employee" },
  { key: "date", label: "Date" },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <button
        className={`px-2 py-1 rounded font-bold text-xs ${
          row.status === 'present' 
            ? 'bg-green-50 text-green-700'
            : row.status === 'absent'
            ? 'bg-red-50 text-red-700'
            : 'bg-yellow-50 text-yellow-700'
        }`}
      >
        {row.status.toUpperCase()}
      </button>
    )
  }
];
```

---

## Features

✅ **Reusable & Configurable**  - Use everywhere with minimal setup
✅ **Automatic Pagination**     - Built-in pagination controls
✅ **Custom Rendering**         - Use render functions for complex cells
✅ **Action Buttons**           - Built-in view/edit/delete actions
✅ **Loading State**            - Shows loading indicator
✅ **Empty State**              - Customizable empty message
✅ **Responsive**               - Mobile-friendly design
✅ **Sortable Columns**         - Ready for extension

---

## Integration Steps

1. **Import the component:**
   ```javascript
   import Table from "../components/table/Table";
   ```

2. **Define columns & actions:**
   ```javascript
   const columns = [/* ... */];
   const actions = [/* ... */];
   ```

3. **Setup pagination state:**
   ```javascript
   const [currentPage, setCurrentPage] = useState(1);
   const totalPages = Math.ceil(data.length / itemsPerPage);
   ```

4. **Use the Table component:**
   ```javascript
   <Table {...props} />
   ```

---

## Notes

- The Table component handles **all pagination logic internally**
- Custom **render functions** give you full control over cell content
- **Actions** column is optional (omit if not needed)
- Component uses **Lucide React** icons
- Styling uses **Tailwind CSS**
