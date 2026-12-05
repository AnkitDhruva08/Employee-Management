from django.db.models import F, Value, CharField
from django.db.models.functions import Concat
from core.models import LeaveRequest, Employee
from core.utils.utils import is_profile_complete
import logging

logger = logging.getLogger(__name__)

def get_leave_requests(is_company, role_id, emp_id, company_id):
    """
    Returns leave requests based on user role and company type.
    - Company users (is_company=True): See all leaves from their company.
    - Role 1 (Admin): See all leaves in their company.
    - Role 2 (HR): See all leaves in their company.
    - Role 3 (Employee): See only their own leaves (if profile is complete).
    """

    # Base annotated query with employee full name
    def base_annotated_query():
        return LeaveRequest.objects.select_related('employee', 'leave_type').annotate(
            username=Concat(
                F('employee__first_name'),
                Value(' '),
                F('employee__last_name'),
                output_field=CharField()
            ),
            leave_type_name=F('leave_type__name')
        ).values(
            'id',
            'username',
            'to_date',
            'from_date',
            'reason',
            'status',
            'applied_at',
            'leave_type_name',
            'leave_type_id',
            'leave_document',
            'comment',
            'employee_id',
            'employee__company_id',
            'employee__role_id'
        ).order_by('-id')

    try:
        # --- CASE 1: COMPANY USER ---
        if is_company:
            leave_requests = base_annotated_query().filter(employee__company_id=company_id)
            return {
                "success": True,
                "is_complete": True,
                "message": "Company leave requests fetched successfully.",
                "data": list(leave_requests),
                "missing_sections": None
            }

        # --- CASE 2: NON-COMPANY USERS ---
        employee = Employee.objects.filter(id=emp_id).first()
        if not employee:
            return {
                "success": False,
                "message": "Employee not found.",
                "data": None
            }

        # Role 1: Admin — all requests in company
        if role_id == 1:
            leave_requests = base_annotated_query().filter(employee__company_id=company_id)
            message = "Admin leave requests fetched successfully."

        # Role 2: HR — all requests in company
        elif role_id == 2:
            leave_requests = base_annotated_query().filter(employee__company_id=company_id)
            message = "HR leave requests fetched successfully."

        # Role 3: Employee — only their own requests
        elif role_id == 3:
            # Check profile completeness before allowing access
            result = is_profile_complete(emp_id)
            if not result.get('is_complete', False):
                return {
                    "success": False,
                    "is_complete": False,
                    "message": result.get('message', 'Profile incomplete.'),
                    "missing_sections": result.get('missing_sections'),
                    "data": None
                }

            leave_requests = base_annotated_query().filter(
                employee_id=emp_id,
                employee__company_id=company_id
            )
            message = "Employee leave requests fetched successfully."

        else:
            return {
                "success": False,
                "message": "Invalid role ID.",
                "data": None
            }

        # Common success response
        return {
            "success": True,
            "is_complete": True,
            "message": message,
            "data": list(leave_requests),
            "missing_sections": None
        }

    except Exception as e:
        logger.error("%s %s", "Error fetching leave requests:", str(e))
        return {
            "success": False,
            "message": str(e),
            "data": None
        }
