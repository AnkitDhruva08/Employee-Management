"""Seed reference data (roles, sidebar links) and an optional demo company.

    python manage.py seed_data              # reference data + demo company
    python manage.py seed_data --if-empty   # demo only when no company exists yet
    python manage.py seed_data --no-demo    # reference data only

Reference data is idempotent (update_or_create by id) and safe to re-run.
Role ids matter: views treat 1=Admin, 2=HR, 3=Employee.
"""
from datetime import date, datetime, time, timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.core.management.color import no_style
from django.db import connection, transaction
from django.utils import timezone

from core import models as m

User = get_user_model()
DEMO_PASSWORD = "Demo@1234"

ROLES = [(1, "Admin", True), (2, "Hr", True), (3, "Employee", True), (4, "Project Manager", False)]

# (id, name, path, color, icon, active)
COMPANY_LINKS = [
    (1, "Home", "/dashboard", "red", "FaHome", True),
    (2, "Employees", "/employee-details", "blue", "FaUserAlt", True),
    (3, "Leave Requests", "/leave-table", "yellow", "FaBell", True),
    (4, "Roles", "/role", "green", "FaCog", True),
    (5, "Events", "/events", "indigo", "FaCalendarAlt", True),
    (6, "Holidays", "/holidays", "green", "FaUmbrellaBeach", True),
    (7, "Attendance Overview", "/attendance-module", "red", "FaUserPlus", True),
    (8, "Tasks Dashboard", "/task-dashboard", "indigo", "FaClipboardList", True),
    (9, "Messaging", "/messaging", "blue", "fa-message", False),
]
ADMIN_LINKS = [
    (1, "Home", "/dashboard", "red", "FaHome", True),
    (2, "Employees", "/employee-details", "blue", "FaUserAlt", True),
    (3, "Leave Requests", "/leave-table", "yellow", "FaBell", True),
    (4, "Roles", "/role", "green", "FaCog", True),
    (5, "Events", "/events", "indigo", "FaCalendarAlt", True),
    (6, "Holidays", "/holidays", "green", "FaUmbrellaBeach", True),
    (7, "Attendance Overview", "/attendance-module", "red", "FaUserPlus", True),
    (8, "Projects", "/projects", "indigo", "FaProjectDiagram", False),
    (9, "Tasks Dashboard", "/task-dashboard", "blue", "FaTasks", True),
    (10, "Apply Leave", "/leave-details", "red", "FaCalendarAlt", True),
]
HR_LINKS = [
    (1, "Home", "/dashboard", "blue", "FaHome", True),
    (2, "Employees", "/employee-details", "green", "FaUserTag", True),
    (3, "Employees by Department", "/hr/employees-department", "indigo", "FaBuilding", False),
    (4, "Attendance Overview", "/attendance-module", "red", "FaCalendarCheck", True),
    (5, "Leave Requests", "/leave-table", "gray", "FaClipboardList", True),
    (6, "Holidays", "/holidays", "red", "FaCalendarAlt", True),
    (7, "Leave Balances", "/hr/leave-balances", "green", "FaBalanceScale", False),
    (8, "Create Tasks", "/create-task", "blue", "FaTasks", False),
    (9, "Performance Ratings", "/hr/performance", "blue", "FaStar", False),
    (10, "Salary Status", "/hr/salaries", "yellow", "FaMoneyCheckAlt", True),
    (11, "Apply Leave", "/leave-details", "red", "FaCalendarAlt", True),
    (12, "Resignations", "/hr/resignations", "indigo", "FaUserMinus", True),
    (13, "LogOut", "/logout", "red", "FaSignOutAlt", False),
]
EMPLOYEE_LINKS = [
    (9, "Home", "/dashboard", "indigo", "FaHome", True),
    (10, "Bank Details", "/bank-details", "red", "FaMoneyBill", False),
    (11, "Nominee Details", "/nominees-details", "blue", "FaUser", False),
    (12, "Documents", "/employee-documents", "yellow", "FaFileAlt", False),
    (13, "Tasks Dashboard", "/task-dashboard", "green", "FaTasks", True),
    (14, "Projects", "/projects", "indigo", "FaProjectDiagram", False),
    (15, "Leave", "/leave-details", "red", "FaCalendarAlt", True),
    (16, "Holiday Calendar", "/holidays", "gray", "FaCalendarAlt", True),
    (17, "Payslips", "/payslips", "blue", "FaMoneyBill", False),
    (18, "Attendance Overview", "/attendance-module", "green", "FaCalendarCheck", True),
]
PROJECT_SIDEBAR = [
    (1, "Home", "/dashboard", "#007bff", "FaHome", False),
    (2, "Projects Dashboard", "/projects", "#28a745", "FaProjectDiagram", True),
    (3, "Bugs & Testing", "/bugs-reportes", "#dc3545", "FaBug", True),
    (4, "Employee Task Today", "/employee-task-today", "#ffc107", "FaTasks", True),
]
TASK_SIDEBAR = [
    (2, "Tasks Dashboard", "/task-dashboard", "#17a2b8", "FaClipboardList", True),
    (3, "Create Task", "/create-task", "#007bff", "FaClipboardList", True),
]

# first, last, email-local, role_id, designation, gender
DEMO_EMPLOYEES = [
    ("Priya", "Sharma", "priya.admin", 1, "Engineering Manager", "female"),
    ("Rahul", "Verma", "rahul.hr", 2, "HR Manager", "male"),
    ("Ankit", "Mishra", "ankit", 3, "Senior Software Engineer", "male"),
    ("Sneha", "Iyer", "sneha", 3, "Frontend Developer", "female"),
    ("Arjun", "Nair", "arjun", 3, "Backend Developer", "male"),
    ("Kavya", "Reddy", "kavya", 3, "QA Engineer", "female"),
]


class Command(BaseCommand):
    help = "Seed roles, sidebar links and (optionally) a demo company with sample data."

    def add_arguments(self, parser):
        parser.add_argument("--no-demo", action="store_true", help="Only seed reference data.")
        parser.add_argument("--if-empty", action="store_true", help="Seed demo data only if no company exists.")

    @transaction.atomic
    def handle(self, *args, **options):
        self.seed_reference_data()
        if options["no_demo"]:
            return
        self.seed_work_for_existing_demo()
        if options["if_empty"] and m.Company.objects.exists():
            self.stdout.write("Companies already exist - demo data skipped.")
            return
        if User.objects.filter(email="hr@acme-demo.com").exists():
            self.stdout.write("Demo company already exists - skipped.")
            return
        self.seed_demo_company()

    # ------------------------------------------------------------------ ref --
    def _upsert_links(self, model, rows):
        for pk, name, path, color, icon, active in rows:
            model.objects.update_or_create(
                id=pk, defaults=dict(name=name, path=path, color=color, icons=icon, active=active)
            )

    def seed_reference_data(self):
        for pk, name, active in ROLES:
            m.Role.objects.update_or_create(id=pk, defaults={"role_name": name, "active": active})
        self._upsert_links(m.CompanyDashboardLink, COMPANY_LINKS)
        self._upsert_links(m.AdminDashboardLink, ADMIN_LINKS)
        self._upsert_links(m.HrDashboardLink, HR_LINKS)
        self._upsert_links(m.EmployeeDashboardLink, EMPLOYEE_LINKS)
        self._upsert_links(m.ProjectSideBar, PROJECT_SIDEBAR)
        self._upsert_links(m.TaskSideBar, TASK_SIDEBAR)

        # explicit ids were inserted -> move Postgres sequences past them
        seq_models = [m.Role, m.CompanyDashboardLink, m.AdminDashboardLink, m.HrDashboardLink,
                      m.EmployeeDashboardLink, m.ProjectSideBar, m.TaskSideBar]
        with connection.cursor() as cursor:
            for sql in connection.ops.sequence_reset_sql(no_style(), seq_models):
                cursor.execute(sql)
        self.stdout.write(self.style.SUCCESS("Reference data seeded (roles + sidebar links)."))

    def seed_work_for_existing_demo(self):
        """Add the work-management demo to a demo company created before the module existed."""
        from work.demo import seed_work_demo

        owner = User.objects.filter(email="hr@acme-demo.com").first()
        company = m.Company.objects.filter(user=owner).first() if owner else None
        if company and seed_work_demo(company, owner):
            self.stdout.write(self.style.SUCCESS("Work-management demo data added to Acme Technologies."))

    # ----------------------------------------------------------------- demo --
    def seed_demo_company(self):
        today = timezone.localdate()

        owner = User.objects.create_user(
            username="Acme Technologies", email="hr@acme-demo.com", password=DEMO_PASSWORD, is_company=True
        )
        company = m.Company.objects.create(
            user=owner, company_name="Acme Technologies", email="hr@acme-demo.com", team_size="50",
            street_address="4th Floor, Prestige Tech Park", city="Bengaluru", state_province="Karnataka",
            zip_code="560103", country="India", contact_number="9876500000",
            created_by=owner, updated_by=owner,
        )

        employees = []
        for i, (first, last, local, role_id, designation, gender) in enumerate(DEMO_EMPLOYEES):
            email = f"{local}@acme-demo.com"
            user = User.objects.create_user(
                username=first, email=email, password=DEMO_PASSWORD,
                first_name=first, last_name=last, is_employee=True,
            )
            joined = today - timedelta(days=400 - i * 45)
            employees.append(m.Employee.objects.create(
                company=company, user=user, first_name=first, last_name=last, role_id=role_id,
                contact_number=f"98765{10000 + i:05d}", company_email=email,
                personal_email=f"{local}.personal@example.com",
                date_of_birth=date(1990 + i, (i % 12) + 1, 10 + i),
                date_of_joining=joined, probation_end=joined + timedelta(days=180),
                reporting_to="Priya Sharma" if role_id != 1 else "Acme Technologies",
                designation=designation, gender=gender, created_by=owner, updated_by=owner,
            ))
        admin, hr, *staff = employees

        # leave types + balances
        leave_types = [
            m.CompanyLeaveType.objects.create(company=company, name=n, code=c, default_days=d)
            for n, c, d in [("Casual Leave", "CL", 12), ("Sick Leave", "SL", 8), ("Privilege Leave", "PL", 18)]
        ]
        for emp in employees:
            for lt in leave_types:
                m.LeaveBalance.objects.create(employee=emp, leave_type=lt, total_days=lt.default_days,
                                              used_days=1 if lt.code == "CL" else 0)

        m.LeaveRequest.objects.create(
            company=company, employee=staff[0], leave_type=leave_types[0], from_date=today + timedelta(days=7),
            to_date=today + timedelta(days=7), duration="Single day", reason="Family function", created_by=staff[0].user,
        )
        m.LeaveRequest.objects.create(
            company=company, employee=staff[1], leave_type=leave_types[1], from_date=today + timedelta(days=3),
            to_date=today + timedelta(days=4), duration="Multiple days", reason="Medical appointment",
            status="HR Approved", hr_reviewed=True, created_by=staff[1].user,
        )
        m.LeaveRequest.objects.create(
            company=company, employee=staff[2], leave_type=leave_types[0], from_date=today - timedelta(days=10),
            duration="Half day", half_day_period="second_half", reason="Personal work",
            status="Admin Approved", hr_reviewed=True, admin_reviewed=True, created_by=staff[2].user,
        )

        # holidays (fixed-date national holidays for this and next year)
        for year in (today.year, today.year + 1):
            for name, month, day in [("New Year's Day", 1, 1), ("Republic Day", 1, 26), ("Labour Day", 5, 1),
                                     ("Independence Day", 8, 15), ("Gandhi Jayanti", 10, 2), ("Christmas", 12, 25)]:
                d = date(year, month, day)
                m.Holiday.objects.create(company=company, name=name, date=d, day_name=d.strftime("%A"),
                                         created_by=owner, updated_by=owner)

        # events
        for offset, title, desc in [
            (5, "Quarterly Town Hall", "Company updates and Q&A with leadership."),
            (12, "Hackathon 2.0", "24-hour internal hackathon - form teams of 3-4."),
            (20, "Annual Team Outing", "Day trip with the whole team."),
        ]:
            m.Event.objects.create(company=company, title=title, date=today + timedelta(days=offset),
                                   description=desc, status="Upcoming", created_by=owner, updated_by=owner)

        # project + kanban board
        project = m.Project.objects.create(
            company=company, project_name="Employee Portal Revamp",
            description="Redesign of the internal employee self-service portal.",
            start_date=today - timedelta(days=30), end_date=today + timedelta(days=60),
            status="In Progress", phase="Development", company_name=company.company_name,
            client_name="Internal", created_by=owner, updated_by=owner,
        )
        project.assigned_to.set(employees)
        m.Project.objects.create(
            company=company, project_name="Mobile Attendance App",
            description="React Native app for geo-fenced attendance.",
            start_date=today + timedelta(days=10), end_date=today + timedelta(days=120),
            status="Planned", phase="Discovery", company_name=company.company_name,
            client_name="Internal", created_by=owner, updated_by=owner,
        ).assigned_to.set([admin, staff[0], staff[2]])

        columns = [
            m.KanbanColumn.objects.create(company=company, project=project, column_name=name, position=i,
                                          created_by=owner, updated_by=owner)
            for i, name in enumerate(["To Do", "In Progress", "Review", "Done"])
        ]
        tasks = [
            ("Design new dashboard layout", "High", 0, [staff[1]]),
            ("Build leave approval API", "High", 1, [staff[2]]),
            ("Integrate Kafka notifications", "Medium", 1, [staff[0], staff[2]]),
            ("Write E2E tests for login", "Medium", 2, [staff[3]]),
            ("Set up CI pipeline", "Low", 3, [staff[0]]),
        ]
        for i, (title, priority, col, assignees) in enumerate(tasks):
            task = m.KanbanTask.objects.create(
                title=title, description=f"<p>{title}.</p>", priority=priority,
                due_date=timezone.make_aware(datetime.combine(today + timedelta(days=3 + i * 2), time(18))),
                tags=[], comments=[], status=columns[col].column_name, column=columns[col],
                project=project, company=company, created_by=owner, updated_by=owner,
            )
            task.assignee.set(assignees)

        bug = m.Bug.objects.create(
            company=company, project=project, title="Profile image not updating in header",
            description="After uploading a new profile picture the header still shows the old one.",
            status="Open", priority="High", created_by=owner, updated_by=owner,
        )
        bug.assigned_to.set([staff[1]])

        # task-management tags + tasks
        tags = {
            name: m.TaskStatusTags.objects.create(company=company, name=name, color=color, icon=icon)
            for name, color, icon in [("Not Started", "gray", "FaRegCircle"), ("In Progress", "blue", "FaSpinner"),
                                      ("Completed", "green", "FaCheckCircle")]
        }
        for name, tag, progress in [("API documentation", "In Progress", 40), ("Sprint planning", "Completed", 100),
                                    ("Performance audit", "Not Started", 0)]:
            t = m.Task.objects.create(company=company, task_name=name, team_lead=admin, project=project,
                                      status=tags[tag], progress=progress, description=name,
                                      created_by=owner, updated_by=owner)
            t.members.set(staff[:2])

        from work.demo import seed_work_demo

        seed_work_demo(company, owner)
        self.stdout.write(self.style.SUCCESS("Demo company created (with Jira-style project EPR)."))
        self.stdout.write(f"  Company login : hr@acme-demo.com / {DEMO_PASSWORD}")
        self.stdout.write(f"  Admin login   : priya.admin@acme-demo.com / {DEMO_PASSWORD}")
        self.stdout.write(f"  HR login      : rahul.hr@acme-demo.com / {DEMO_PASSWORD}")
        self.stdout.write(f"  Employee login: ankit@acme-demo.com / {DEMO_PASSWORD}")
