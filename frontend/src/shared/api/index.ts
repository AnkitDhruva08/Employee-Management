// utils/api.js

import { formatDistanceToNowStrict, differenceInHours, differenceInDays, differenceInMonths, differenceInMinutes, } from "date-fns";


import { API_BASE_URL, BACKEND_URL } from "@/config";

const handleResponse = async (res) => {
  if (res.status === 401) {
    localStorage.removeItem("authToken");
    window.location.href = "/login";
    return;
  }

  if (!res.ok) {
    let errorMessage = "Something went wrong";
    try {
      const errorData = await res.json();
      errorMessage = errorData.detail || errorData.message || JSON.stringify(errorData);
    } catch {
      errorMessage = await res.text();
    }
    throw new Error(errorMessage);
  }

  const contentType = res.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return await res.json();
  } else {
    return null;
  }
};

const getAuthHeaders = (token) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});


// 🔐 Role-Based Dashboard API
export const fetchDashboard = async (token) => {
  const res = await fetch(`${API_BASE_URL}/dashboard/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  return await handleResponse(res);
};

// 🔗 Dashboard Links
export const fetchDashboardLink = async (token) => {
  const res = await fetch(`${API_BASE_URL}/dashboard-link/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return await handleResponse(res);
};

// 📅 Holiday Calendar
export const fetchHolidays = async (token) => {
  const res = await fetch(`${API_BASE_URL}/holidays/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  return await handleResponse(res);
};

// 🚪 Logout
export const logout = async (token) => {
  const res = await fetch(`${API_BASE_URL}/logout/`, {
    method: "DELETE",
    headers: getAuthHeaders(token),
  });

  const data = await handleResponse(res);
  return data;
};


// 👥 Employees
export const fetchEmployees = async (token) => {
  const res = await fetch(`${API_BASE_URL}/employees/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data
};

// fetch repoting employee list
export const fetchReportingEmployees = async (token) => {
  const res = await fetch(`${API_BASE_URL}/reporting-employees/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data
};


// 👥 Employee Details
export const fetchEmployeeDetails = async (token, id) => {
  const res = await fetch(`${API_BASE_URL}/employee/${id}/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data
};






// 👤 User Profile
export const fetchUserProfile = async (token) => {
  const res = await fetch(`${API_BASE_URL}/employee-profile/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data
};




//  User project
export const fetchProjectsData = async (token) => {
  const res = await fetch(`${API_BASE_URL}/project-management/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data
};


export const fetchProjects = async (token, page = 1, pageSize = 2, status = "", project_id) => {
  const url = new URL(`${API_BASE_URL}/project-management/`);
  url.searchParams.append("page", String(page));
  url.searchParams.append("page_size", String(pageSize));
  if (status) url.searchParams.append("status", status);
  if (project_id) url.searchParams.append("project_id", project_id);
  const res = await fetch(url, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};





// function for fetching bugs reports
export const fetchBugsReports = async (
  token,
  status = "",
  priority = "",
  project_id = ""
) => {
  const url = new URL(`${API_BASE_URL}/bugs-reportes/`);

  if (status) url.searchParams.append("status", status);
  if (priority) url.searchParams.append("priority", priority);
  if (project_id) url.searchParams.append("project_id", project_id);

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  const data = await handleResponse(res);
  return data;
};

// function for fetching bug details by id
export const fetchBugDetails = async (token, bugId) => {
  const res = await fetch(`${API_BASE_URL}/bugs-reportes/${bugId}/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};





//  function for fetch the bugs reports 
export const fecthTasks = async (token, tag = "", employee = "",
  startDate = "",
  endDate = "",
  month = ""
) => {
  const url = new URL(`${API_BASE_URL}/task-management/`);

  if (tag) url.searchParams.append("tag", tag);
  if (employee) url.searchParams.append("employee", employee);
  if (startDate) url.searchParams.append("start_date", startDate);
  if (endDate) url.searchParams.append("end_date", endDate);
  if (month) url.searchParams.append("month", month);

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return await handleResponse(res);
};


// fecth task based on id
export const fetchTaskById = async (token, task_id) => {
  const res = await fetch(`${API_BASE_URL}/task-management/${task_id}/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};
//  function for fetch the bugs reports 
export const fetchProjectSidebar = async (token) => {
  const res = await fetch(`${API_BASE_URL}/project-sidebar/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data
};


//  function for fetch the bugs reports 
export const fetchTaskSideBar = async (token) => {
  const res = await fetch(`${API_BASE_URL}/task-sidebar/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data
};



// function for fetching notifications
export const fetchNotifications = async (token) => {
  const res = await fetch(`${API_BASE_URL}/notifications/`, {
    headers: getAuthHeaders(token),
  });
  return handleResponse(res);
};

export const fetchNotificationById = async (token, id) => {
  const res = await fetch(`${API_BASE_URL}/notifications/${id}/`, {
    headers: getAuthHeaders(token),
  });
  return handleResponse(res);
};


//  fect dashboard details 
export const fetchDashboardDetails = async (token) => {
  const res = await fetch(`${API_BASE_URL}/dashboard/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};


//  fecth unread notifications
export const fetchUnreadNotifications = async (token) => {
  const res = await fetch(`${API_BASE_URL}/notifications/unread/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};


// fecth projec based on id
export const fetchProjectById = async (token, project_id) => {
  const res = await fetch(`${API_BASE_URL}/project-management/${project_id}/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};


// project dropdown
export const fetchProjectDropdown = async (token) => {
  const res = await fetch(`${API_BASE_URL}/project-dropdown/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};



// fetch current logged in user details
export const fetchCurrentUserDetails = async (token) => {
  const res = await fetch(`${API_BASE_URL}/current-user-profile/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};


// fetch user role 
export const fetchRoles = async (token) => {
  const res = await fetch(`${API_BASE_URL}/roles/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};


// load notification

export const loadNotifications = async (token) => {
  const res = await fetch(`${API_BASE_URL}/roles/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};

//  function for laod tags
export const loadTaskTags = async (token) => {
  const res = await fetch(`${API_BASE_URL}/task-tags/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};






// Helper to get the avatar URL
const getAvatarUrl = async (memberId) => {
  const url = `${BACKEND_URL}/api/get_user_avatar/${memberId}/`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      console.warn(`⚠️ Avatar not found for member ${memberId}. Status: ${response.status}`);
      return null;
    }

    const data = await response.json();

    const avatarUrl = data.profile_image
      ? `${BACKEND_URL}/${data.profile_image}`
      : "";

    return avatarUrl;
  } catch (error) {
    console.error(`Error fetching avatar for member ${memberId}:`, error);
    return null;
  }
};

// Main function to generate task cards


// export const generateTaskCards = async (taskData, tagList, filterEmployeeId) => {
//   const allCards: any[] = [];

//   // 🔒 Handle null/undefined or non-array data
//   if (!taskData) return allCards;

//   // 👇 Normalize to array if it's a single task object
//   const tasks = Array.isArray(taskData) ? taskData : [taskData];

//   for (const task of tasks) {
//     const memberNames = task.member_names?.split(',').map(name => name.trim()) || [];

//     for (let i = 0; i < task.members.length; i++) {
//       const memberId = task.members[i];

//       // ✅ Skip if filter is applied and this member doesn't match
//       if (filterEmployeeId && parseInt(filterEmployeeId) !== memberId) continue;

//       const name = memberNames[i] || `Member ${memberId}`;
//       const avatar = await getAvatarUrl(memberId);

//       const matchedTag = tagList.find(tag => tag.id === task.status);
//       const tagName = matchedTag ? matchedTag.name : "Unknown";

//       const card = {
//         id: task.id,
//         employee: name,
//         memberId,
//         avatar,
//         title: task.task_name,
//         description: task.description?.replace(/<\/?[^>]+(>|$)/g, "") || "",
//         date: new Date(task.created_at).toISOString().split('T')[0],
//         tags: [tagName],
//       };

//       allCards.push(card);
//     }
//   }

//   return allCards;
// };

export const generateTaskCards = async (taskData, tagList, filterEmployeeId) => {
  const allCards: any[] = [];

  console.log("taskData Api  ===<<<>>>", taskData);

  // 🔒 Handle null/undefined or non-array data
  if (!taskData) return allCards;

  // 👇 Normalize to array if it's a single task object
  const tasks = Array.isArray(taskData) ? taskData : [taskData];

  for (const task of tasks) {
    // 👇 Extract member IDs and names
    const memberIds = task.assignee || []; // e.g. [107, 103]
    const memberObjs = task.assignees || []; // e.g. [{id, name}, ...]

    for (let i = 0; i < memberIds.length; i++) {
      const memberId = memberIds[i];

      // ✅ Skip if filter is applied and this member doesn't match
      if (filterEmployeeId && parseInt(filterEmployeeId) !== memberId) continue;

      // 👇 Match name from `assignees` array, fallback to generic name
      const memberObj = memberObjs.find((m) => m.id === memberId);
      const name = memberObj ? memberObj.username : `Member ${memberId}`;

      const avatar = await getAvatarUrl(memberId);

      // 👇 Match status from tagList
      const matchedTag = tagList.find((tag) => tag.id === task.status || tag.name === task.status);
      const tagName = matchedTag ? matchedTag.name : task.status || "Unknown";

      const card = {
        id: task.id,
        employee: name,
        memberId,
        avatar,
        title: task.title,
        description: task.description?.replace(/<\/?[^>]+(>|$)/g, "") || "",
        date: new Date(task.created_at).toISOString().split("T")[0],
        tags: [tagName],
      };

      allCards.push(card);
    }
  }

  return allCards;
};



//  fetch attendance data 

export const fetchEmployeesAttendance = async (
  token,
  {
    employeeId = "",
    month = "",
    year = "",
    specificDate = "",
    startDate = "",
    endDate = "",
  } = {}
) => {
  const url = new URL(`${API_BASE_URL}/attendance/`);

  if (employeeId && employeeId !== "all") url.searchParams.append("employee_id", employeeId);
  if (month) url.searchParams.append("month", month);
  if (year) url.searchParams.append("year", year);
  if (specificDate) url.searchParams.append("specific_date", specificDate);
  if (startDate) url.searchParams.append("start_date", startDate);
  if (endDate) url.searchParams.append("end_date", endDate);

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  return await handleResponse(res);
};




// function for fetch events 
export const fecthevents = async (token) => {
  const res = await fetch(`${API_BASE_URL}/events/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};


// function for fetch kanban column 
export const fetchKanbanColumn = async (token, projectId) => {
  const res = await fetch(`${API_BASE_URL}/kanban-columns/${projectId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};

// fetch all column for task dashboard
export const fetchTaskStatuses = async (token) => {
  const res = await fetch(`${API_BASE_URL}/kanban-columns/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
};


// Helper function to create filtered URL
export const createFilteredUrl = (baseUrl, filters = {}) => {
  const url = new URL(baseUrl);
  
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      if (Array.isArray(value)) {
        value.forEach(v => url.searchParams.append(key, String(v)));
      } else {
        url.searchParams.append(key, String(value));
      }
    }
  });
  
  return url.toString();
};

export const fetchTasksWithFilters = async (token, projectId, filters = {}) => {
  const url = createFilteredUrl(
    `${API_BASE_URL}/kanban-tasks/project/${projectId}`, 
    filters
  );

  console.log("Fetching URL:", url);

  const res = await fetch(url, {
    method: "GET",
    headers: getAuthHeaders(token),
  });

  const data = await handleResponse(res);
  return data;
};



// function for fetch filter task 
export const fetchAllTasksWithFilters = async (token, filters = {}) => {
  console.log('filters in api.js ==>>', filters);
  const url = createFilteredUrl(`${API_BASE_URL}/kanban-tasks/`, filters);
  
  console.log("url<<<>>", url);
  
  const res = await fetch(url, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  
  const data = await handleResponse(res);
  console.log(`✅ Fetched ${data.count || data.length} tasks`);
  return data;
};





// smart time date day minutes hours months function 
export const formatSmartTime = (dateString) => {
  if (!dateString) return "Unknown";

  const date = new Date(dateString);
  const now = new Date();

  const minutes = differenceInMinutes(now, date);
  const hours = differenceInHours(now, date);
  const days = differenceInDays(now, date);
  const months = differenceInMonths(now, date);

  if (minutes < 1) {
    return "Just now";
  } else if (minutes < 60) {
    return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`;
  } else if (hours < 24) {
    return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
  } else if (days < 30) {
    return `${days} day${days !== 1 ? "s" : ""} ago`;
  } else {
    return `${months} month${months !== 1 ? "s" : ""} ago`;
  }
};


// fetch kanban task based on task fetchTaskById 
export const fetchKanbanTaskById = async(token, taskId) => {
  const res = await fetch(`${API_BASE_URL}/kanban-tasks/task/${taskId}/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
}


export const fetchLeaveTypes = async(token) => {
  const res = await fetch(`${API_BASE_URL}/leave-types/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
}

export const fetchLeaveRequests = async(token) => {
  const res = await fetch(`${API_BASE_URL}/leave-requests/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data.data || [];;
}


export const fetchEmployeeLeaveRequest = async(token) => {
  const res = await fetch(`${API_BASE_URL}/leave-requests-deatails/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
}

export const fetchEmployeeLeaveBalance = async(token) => {
  const res = await fetch(`${API_BASE_URL}/leave-balance-deatails/`, {
    method: "GET",
    headers: getAuthHeaders(token),
  });
  const data = await handleResponse(res);
  return data;
}







