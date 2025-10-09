from django.conf import settings
from core.models import LeaveRequest, LeaveBalance, Employee, Company, CompanyLeaveType
from datetime import date
from django.db.models import Sum, F, Value, CharField
from django.db.models.functions import Coalesce, Concat
from core.serializers import LeaveRequestSerializer
from django.core.exceptions import ObjectDoesNotExist
from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from core.utils.leave_utils import get_leave_requests
from core.utils.utils import is_profile_complete
from django.core.mail import send_mail
from django.utils import timezone
from django.conf import settings
from core.async_task.tasks import send_email_task
from core.utils.pagination import CustomPagination

User = get_user_model()  



User = get_user_model()

class LeaveTypeAPIView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get(self, request):
        """
        Return all active leave types related company of the requesting user.
        """
        try:
            user = request.user
            user_data = User.objects.get(email=user.email)
            company_id = None

            if user_data.is_employee:
                employee = Employee.objects.get(company_email=user.email)
                company_id = employee.company_id

            # COMPANY ADMIN FLOW
            elif user_data.is_company:
                company = Company.objects.get(email=user_data.email)
                company_id = company.id


            else:
                return Response({"detail": "Unauthorized access"}, status=403)
           
            # Get all active leave types for user's company
            leave_types = CompanyLeaveType.objects.filter(company_id=company_id, active=True).values('id', 'name', 'code', 'default_days')
            return Response({'leave_types': list(leave_types)}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def post(self, request):
        """
        Add a new leave type (only for role_id 1, 2 or company user)
        """
        try:
            user = request.user
            role_id = getattr(user, 'role_id', None)
            is_company = getattr(user, 'is_company', False)

            if not (is_company or role_id in [1, 2]):
                return Response({'error': 'You are not allowed to add leave types.'}, status=status.HTTP_403_FORBIDDEN)

            name = request.data.get('name')
            code = request.data.get('code')
            default_days = request.data.get('default_days', 0)

            if not name or not code:
                return Response({'error': 'Name and code are required.'}, status=status.HTTP_400_BAD_REQUEST)

            # Check duplicates for the same company
            if CompanyLeaveType.objects.filter(company=user.company, name__iexact=name).exists():
                return Response({'error': 'Leave type already exists.'}, status=status.HTTP_400_BAD_REQUEST)

            leave_type = CompanyLeaveType.objects.create(
                company=user.company,
                name=name,
                code=code,
                default_days=default_days
            )

            return Response({
                'success': 'Leave type created successfully.',
                'leave_type': {'id': leave_type.id, 'name': leave_type.name, 'code': leave_type.code, 'default_days': leave_type.default_days}
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        



# class LeaveRequestViewSet(APIView):
#     queryset = LeaveRequest.objects.all()
#     serializer_class = LeaveRequestSerializer
#     permission_classes = [IsAuthenticated]
#     parser_classes = [JSONParser, MultiPartParser, FormParser]
        
#     def get(self, request):
#         try:
#             email = request.user.email
#             is_company = Company.objects.filter(email=email).exists()
#             role_id = None
#             emp_id = None
#             company_id = None
#             if not is_company:
#                 try:
#                     employee = Employee.objects.get(company_email=email)
#                     role_id = employee.role_id
#                     emp_id = employee.id
#                     company_id = employee.company_id
#                 except Employee.DoesNotExist:
#                     return Response({'error': 'Employee not found'}, status=404)
                
#             if(is_company):
#                 company_data = Company.objects.get(email = request.user.email)
#                 company_id = company_data.id


#             data = get_leave_requests(is_company, role_id, emp_id, company_id)
#             print('data ==<<<>>', data)
#             if data.get('success') is False:
#                 return Response({
#                     "is_complete": data.get('is_complete', False),
#                     "message": data.get('message', 'Profile incomplete.'),
#                     "missing_sections": data.get('missing_sections', None),
#                     "data": None
#                 }, status=200)

#             return Response(data, status=200)

#         except Exception as e:
#             return Response({'error': str(e)}, status=500)


#     def post(self, request, *args, **kwargs):
#         try:
#             # Get employee & company
#             employee = Employee.objects.get(company_email=request.user.email)
#             company = Company.objects.get(id=employee.company_id, active=True)

#             # Make request.data mutable
#             request.data._mutable = True

#             # Enrich request data
#             request.data['employee'] = employee.id
#             request.data['company_id'] = employee.company_id
#             request.data['active'] = True

#             # HR auto-approval
#             if employee.role_id == 2:
#                 request.data['hr_reviewed'] = True
#                 request.data['status'] = 'HR Approved'

#             # Handle single day leave
#             if request.data.get('duration', '').lower() == 'single day':
#                 request.data['to_date'] = request.data.get('from_date')

#             # Remove to_date if empty
#             if not request.data.get('to_date'):
#                 request.data.pop('to_date', None)

#             # Handle file upload
#             if 'attachment' in request.FILES:
#                 request.data['leave_document'] = request.FILES['attachment']

#             # Serialize request
#             serializer = LeaveRequestSerializer(data=request.data)
#             if serializer.is_valid():
#                 leave_instance = serializer.save()

#                 # --- Email Notification ---
#                 # Prepare recipients
#                 recipients = []

#                 # Superuser
#                 super_user = User.objects.filter(is_superuser=True).first()
#                 if super_user:
#                     recipients.append(super_user.email)

#                 # HR
#                 hr_user = Employee.objects.filter(role_id=2, company_id=company.id).first()
#                 if hr_user and hr_user.company_email not in recipients and hr_user.company_email != employee.company_email:
#                     recipients.append(hr_user.company_email)

#                 # Admin
#                 admin_user = Employee.objects.filter(role_id=1, company_id=company.id).first()
#                 if admin_user and admin_user.company_email not in recipients:
#                     recipients.append(admin_user.company_email)

#                 # Company user
#                 if company.user.email not in recipients:
#                     recipients.append(company.user.email)

#                 print("Recipients list before sending email:", recipients)

#                 # Email content
#                 employee_name = f"{employee.first_name} {employee.last_name}"
#                 leave_type_name = leave_instance.leave_type.name
#                 from_date = leave_instance.from_date
#                 to_date = leave_instance.to_date or "-"
#                 reason = leave_instance.reason
#                 submitted_on = timezone.now().strftime("%B %d, %Y %I:%M %p")
#                 current_status = 'HR Approved' if employee.role_id == 2 else 'Pending Review'

#                 subject = f"📩 Leave Request Submitted by {employee_name}"
#                 print('subject ==<<<', subject)
#                 print('recipients ==<<<', recipients)
#                 print('employee.company_email ==<<<>>', employee.company_email)
#                 message = (
#                     f"Hello Team,\n\n"
#                     f"A new leave request has been submitted in the Employee Management System.\n\n"
#                     f"👤 Employee: {employee_name}\n"
#                     f"🏢 Company: {company.company_name}\n"
#                     f"📧 Email: {employee.company_email}\n"
#                     f"🗓️ Leave Type: {leave_type_name}\n"
#                     f"📅 From: {from_date}\n"
#                     f"📅 To: {to_date}\n"
#                     f"📝 Reason: {reason}\n"
#                     f"🕒 Submitted On: {submitted_on}\n\n"
#                     f"📌 Current Status: {current_status}\n\n"
#                     f"➡️ Please log in to the system to review and take appropriate action:\n"
#                     f"🔗 http://localhost:5173/login\n\n"
#                     f"Thank you,\nEmployee Management System"
#                 )

#                 # Send emails
#                 for email in recipients:
#                     send_email_task.delay(subject, message, email)

#                 return Response(
#                     {'success': 'Leave request created successfully.', 'data': serializer.data},
#                     status=status.HTTP_201_CREATED
#                 )
#             else:
#                 print("Serializer errors:", serializer.errors)
#                 return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

#         except ObjectDoesNotExist:
#             return Response({'error': 'Employee or Company not found.'}, status=status.HTTP_404_NOT_FOUND)
#         except Exception as e:
#             print("Leave request error:", str(e))
#             return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)




#     def put(self, request, pk, *args, **kwargs):
#         try:
#             leave_request = LeaveRequest.objects.get(pk=pk)
#             data = request.data.copy()
#             print('data ===>>>', data)
#             leave_status = request.data.get('status')
#             leave_comments = request.data.get('comment')

#             # Get current user
#             user_data = User.objects.get(email=request.user.email)
#             company_id = None
#             recipients = []

#             # Superuser email
#             try:
#                 super_user = User.objects.get(is_superuser=True)
#                 recipients.append(super_user.email)
#             except User.DoesNotExist:
#                 pass  # Optional: Log or handle missing superuser

#             # Determine company ID and add HR/Admin emails
#             if user_data.is_company:
#                 company_data = Company.objects.get(user_id=user_data)
#                 company_id = company_data.id

#             elif user_data.is_employee:
#                 employee_data = Employee.objects.get(user_id=user_data.id)
#                 company_id = employee_data.company_id

#                 # Add Admin & HR (only if not the same user)
#                 admin_user = Employee.objects.filter(company_id=company_id, role_id=1, active=True).exclude(id=employee_data.id).first()
#                 hr_user = Employee.objects.filter(company_id=company_id, role_id=2, active=True).exclude(id=employee_data.id).first()

#                 if admin_user:
#                     recipients.append(admin_user.company_email)
#                 if hr_user:
#                     recipients.append(hr_user.company_email)

#             # Set review flags based on status
#             status_val = data.get('status')
#             if status_val == 'HR Approved':
#                 data['hr_reviewed'] = True
#             if status_val == 'Admin Approved':
#                 data['admin_reviewed'] = True
#                 data['hr_reviewed'] = True

#             # Get leave and employee data
#             leave_data = LeaveRequest.objects.get(id=pk)
#             leave_applicant = Employee.objects.get(id=leave_data.employee_id)
#             recipients.append(leave_applicant.company_email)

#             # Get company info
#             company_user = Company.objects.get(id=company_id)

#             # Update the leave request
#             serializer = LeaveRequestSerializer(leave_request, data=data, partial=True)
#             if serializer.is_valid():
#                 serializer.save()

#                 # Get full name of the employee
#                 employee_name = f"{leave_applicant.first_name} {leave_applicant.last_name}"
#                 leave_status = data.get("status", "Updated")
#                 leave_comments = data.get("comments", "").strip()

#                 # Format the subject
#                 subject = f"📢 Leave Request {leave_status} Notification"

#                 # Format the message body
#                 message = (
#                     f"Dear {employee_name},\n\n"
#                     f"This is to inform you that the status of your leave request has been updated in the Employee Management System.\n\n"
#                     f"📝 **Leave Details**:\n"
#                     f"• Type: {leave_data.leave_type}\n"
#                     f"• From: {leave_data.from_date}\n"
#                     f"• To: {leave_data.to_date}\n"
#                     f"• Reason: {leave_data.reason}\n"
#                 )

#                 # Add comments if available
#                 if leave_comments:
#                     message += f"• Reviewer Comments: {leave_comments}\n"

#                 # Add status and login info
#                 message += (
#                     f"\n📌 **Updated Status**: {leave_status}\n\n"
#                     f"You can log in to your account for more details or to take further action:\n"
#                     f"🔗 http://localhost:5173/login\n\n"
#                     f"Best regards,\n"
#                     f"{company_user.company_name} HR Team\n"
#                     f"Employee Management System"
#                 )

#                 # Send to the specific employee only
#                 send_email_task.delay(subject, message, [leave_applicant.company_email])

#                 return Response({'success': 'Leave request updated successfully.'}, status=status.HTTP_200_OK)
#             else:
#                 print("Serializer errors:", serializer.errors)
#                 return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

#         except LeaveRequest.DoesNotExist:
#             return Response({'error': 'Leave request not found'}, status=status.HTTP_404_NOT_FOUND)

#         except Exception as e:
#             print("Error during update:", str(e))
#             return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

class LeaveRequestViewSet(APIView):
    queryset = LeaveRequest.objects.all()
    serializer_class = LeaveRequestSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]
        
    def get(self, request):
        try:
            email = request.user.email
            is_company = Company.objects.filter(email=email).exists()
            role_id = None
            emp_id = None
            company_id = None
            if not is_company:
                try:
                    employee = Employee.objects.get(company_email=email)
                    role_id = employee.role_id
                    emp_id = employee.id
                    company_id = employee.company_id
                except Employee.DoesNotExist:
                    return Response({'error': 'Employee not found'}, status=404)
                
            if(is_company):
                company_data = Company.objects.get(email = request.user.email)
                company_id = company_data.id

            data = get_leave_requests(is_company, role_id, emp_id, company_id)
            print('data ==<<<>>', data)
            if data.get('success') is False:
                return Response({
                    "is_complete": data.get('is_complete', False),
                    "message": data.get('message', 'Profile incomplete.'),
                    "missing_sections": data.get('missing_sections', None),
                    "data": None
                }, status=200)

            return Response(data, status=200)

        except Exception as e:
            return Response({'error': str(e)}, status=500)

    def post(self, request, *args, **kwargs):
        try:
            # Get employee & company
            employee = Employee.objects.get(company_email=request.user.email)
            company = Company.objects.get(id=employee.company_id, active=True)

            # Make request.data mutable
            request.data._mutable = True

            # Enrich request data
            request.data['employee'] = employee.id
            request.data['company_id'] = employee.company_id
            request.data['active'] = True

            # HR auto-approval
            if employee.role_id == 2:
                request.data['hr_reviewed'] = True
                request.data['status'] = 'HR Approved'

            # Handle single day leave - auto-set to_date
            if request.data.get('duration') == 'Single day':
                request.data['to_date'] = request.data.get('from_date')

            # Handle half day - ensure proper data
            if request.data.get('duration') == 'Half day':
                # Clear to_date for half day
                request.data['to_date'] = None
            elif request.data.get('duration') != 'Multiple days':
                # Clear to_date for single day (already set above)
                request.data['to_date'] = request.data.get('from_date')

            # Remove empty to_date
            if not request.data.get('to_date'):
                request.data.pop('to_date', None)

            # Handle file upload - map 'attachment' to 'leave_document'
            if 'attachment' in request.FILES:
                request.data['leave_document'] = request.FILES['attachment']
            elif 'leave_document' in request.FILES:
                # Also handle if sent as 'leave_document'
                request.data['leave_document'] = request.FILES['leave_document']

            # Serialize request
            serializer = LeaveRequestSerializer(data=request.data)
            if serializer.is_valid():
                leave_instance = serializer.save()

                # Calculate total days for email
                total_days = leave_instance.total_days
                days_text = f"{total_days} {'day' if total_days == 1 else 'days'}" if total_days != 0.5 else "half day"

                # --- Email Notification ---
                # Prepare recipients
                recipients = []

                # Superuser
                super_user = User.objects.filter(is_superuser=True).first()
                if super_user:
                    recipients.append(super_user.email)

                # HR
                hr_user = Employee.objects.filter(role_id=2, company_id=company.id).first()
                if hr_user and hr_user.company_email not in recipients and hr_user.company_email != employee.company_email:
                    recipients.append(hr_user.company_email)

                # Admin
                admin_user = Employee.objects.filter(role_id=1, company_id=company.id).first()
                if admin_user and admin_user.company_email not in recipients:
                    recipients.append(admin_user.company_email)

                # Company user
                if company.user.email not in recipients:
                    recipients.append(company.user.email)

                print("Recipients list before sending email:", recipients)

                # Email content
                employee_name = f"{employee.first_name} {employee.last_name}"
                leave_type_name = leave_instance.leave_type.name
                from_date = leave_instance.from_date
                to_date = leave_instance.to_date or "-"
                duration = leave_instance.duration
                reason = leave_instance.reason
                submitted_on = timezone.now().strftime("%B %d, %Y %I:%M %p")
                current_status = 'HR Approved' if employee.role_id == 2 else 'Pending Review'

                subject = f"📩 Leave Request Submitted by {employee_name}"
                
                message = (
                    f"Hello Team,\n\n"
                    f"A new leave request has been submitted in the Employee Management System.\n\n"
                    f"👤 Employee: {employee_name}\n"
                    f"🏢 Company: {company.company_name}\n"
                    f"📧 Email: {employee.company_email}\n"
                    f"🗓️ Leave Type: {leave_type_name}\n"
                    f"⏱️ Duration: {duration} ({days_text})\n"
                )

                # Add half day period if applicable
                if leave_instance.duration == 'Half day' and leave_instance.half_day_period:
                    period_display = dict(LeaveRequest.HALF_DAY_PERIOD_CHOICES).get(leave_instance.half_day_period, leave_instance.half_day_period)
                    message += f"🕒 Period: {period_display}\n"

                message += (
                    f"📅 From: {from_date}\n"
                    f"📅 To: {to_date}\n"
                    f"📝 Reason: {reason}\n"
                    f"🕒 Submitted On: {submitted_on}\n\n"
                    f"📌 Current Status: {current_status}\n\n"
                    f"➡️ Please log in to the system to review and take appropriate action:\n"
                    f"🔗 http://localhost:5173/login\n\n"
                    f"Thank you,\nEmployee Management System"
                )

                # Send emails
                for email in recipients:
                    send_email_task.delay(subject, message, email)

                return Response(
                    {'success': 'Leave request created successfully.', 'data': serializer.data},
                    status=status.HTTP_201_CREATED
                )
            else:
                print("Serializer errors:", serializer.errors)
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        except ObjectDoesNotExist:
            return Response({'error': 'Employee or Company not found.'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            print("Leave request error:", str(e))
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request, pk, *args, **kwargs):
        try:
            leave_request = LeaveRequest.objects.get(pk=pk)
            data = request.data.copy()
            print('data ===>>>', data)
            leave_status = request.data.get('status')
            leave_comments = request.data.get('comment')

            # Get current user
            user_data = User.objects.get(email=request.user.email)
            company_id = None
            recipients = []

            # Superuser email
            try:
                super_user = User.objects.get(is_superuser=True)
                recipients.append(super_user.email)
            except User.DoesNotExist:
                pass  # Optional: Log or handle missing superuser

            # Determine company ID and add HR/Admin emails
            if user_data.is_company:
                company_data = Company.objects.get(user_id=user_data)
                company_id = company_data.id

            elif user_data.is_employee:
                employee_data = Employee.objects.get(user_id=user_data.id)
                company_id = employee_data.company_id

                # Add Admin & HR (only if not the same user)
                admin_user = Employee.objects.filter(company_id=company_id, role_id=1, active=True).exclude(id=employee_data.id).first()
                hr_user = Employee.objects.filter(company_id=company_id, role_id=2, active=True).exclude(id=employee_data.id).first()

                if admin_user:
                    recipients.append(admin_user.company_email)
                if hr_user:
                    recipients.append(hr_user.company_email)

            # Set review flags based on status
            status_val = data.get('status')
            if status_val == 'HR Approved':
                data['hr_reviewed'] = True
            if status_val == 'Admin Approved':
                data['admin_reviewed'] = True
                data['hr_reviewed'] = True

            # Get leave and employee data
            leave_data = LeaveRequest.objects.get(id=pk)
            leave_applicant = Employee.objects.get(id=leave_data.employee_id)
            recipients.append(leave_applicant.company_email)

            # Get company info
            company_user = Company.objects.get(id=company_id)

            # Calculate total days for email
            total_days = leave_data.total_days
            days_text = f"{total_days} {'day' if total_days == 1 else 'days'}" if total_days != 0.5 else "half day"

            # Update the leave request
            serializer = LeaveRequestSerializer(leave_request, data=data, partial=True)
            if serializer.is_valid():
                serializer.save()

                # Get full name of the employee
                employee_name = f"{leave_applicant.first_name} {leave_applicant.last_name}"
                leave_status = data.get("status", "Updated")
                leave_comments = data.get("comments", "").strip()

                # Format the subject
                subject = f"📢 Leave Request {leave_status} Notification"

                # Format the message body
                message = (
                    f"Dear {employee_name},\n\n"
                    f"This is to inform you that the status of your leave request has been updated in the Employee Management System.\n\n"
                    f"📝 **Leave Details**:\n"
                    f"• Type: {leave_data.leave_type}\n"
                    f"• Duration: {leave_data.duration} ({days_text})\n"
                )

                # Add half day period if applicable
                if leave_data.duration == 'Half day' and leave_data.half_day_period:
                    period_display = dict(LeaveRequest.HALF_DAY_PERIOD_CHOICES).get(leave_data.half_day_period, leave_data.half_day_period)
                    message += f"• Period: {period_display}\n"

                message += (
                    f"• From: {leave_data.from_date}\n"
                    f"• To: {leave_data.to_date}\n"
                    f"• Reason: {leave_data.reason}\n"
                )

                # Add comments if available
                if leave_comments:
                    message += f"• Reviewer Comments: {leave_comments}\n"

                # Add status and login info
                message += (
                    f"\n📌 **Updated Status**: {leave_status}\n\n"
                    f"You can log in to your account for more details or to take further action:\n"
                    f"🔗 http://localhost:5173/login\n\n"
                    f"Best regards,\n"
                    f"{company_user.company_name} HR Team\n"
                    f"Employee Management System"
                )

                # Send to the specific employee only
                send_email_task.delay(subject, message, [leave_applicant.company_email])

                return Response({'success': 'Leave request updated successfully.'}, status=status.HTTP_200_OK)
            else:
                print("Serializer errors:", serializer.errors)
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        except LeaveRequest.DoesNotExist:
            return Response({'error': 'Leave request not found'}, status=status.HTTP_404_NOT_FOUND)

        except Exception as e:
            print("Error during update:", str(e))
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)



class EmployeeLeaveRequestView(APIView, CustomPagination):
    permission_classes = [IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get(self, request):
        try:
            # Get current logged-in user's email
            email = request.user.email

            # Find employee using company email
            employee = Employee.objects.get(company_email=email)

            # Fetch all leave requests for the current employee
            leave_requests = (
                LeaveRequest.objects.filter(employee_id=employee.id)
                .select_related('leave_type')
                .annotate(
                    username=Concat(
                        F('employee__first_name'),
                        Value(' '),
                        F('employee__last_name'),
                        output_field=CharField()
                    ),
                    leave_type_name=F('leave_type__name')
                )
                .values(
                    'id',
                    'username',
                    'to_date',
                    'from_date',
                    'reason',
                    'duration',
                    'status',
                    'applied_at',
                    'leave_type_name',
                    'leave_type_id',
                    'leave_document',
                    'comment',
                    'employee_id',
                    'employee__company_id',
                    'employee__role_id'
                )
                .order_by('-id')
            )

            # Apply pagination
            paginated_data = self.paginate_queryset(leave_requests, request, view=self)

            return self.get_paginated_response(paginated_data)

        except Employee.DoesNotExist:
            return Response({'error': 'Employee not found.'}, status=status.HTTP_404_NOT_FOUND)

        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        







class EmployeeLeaveSummaryView(APIView):
    """
    Provides a detailed summary of an employee's leave usage for the current calendar year.
    Includes total allocated, used, remaining leaves, and per-leave-type breakdown
    based on the company's defined leave types.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            # 1️⃣ Get logged-in employee and company
            employee = Employee.objects.select_related('company').get(company_email=request.user.email)
            company = employee.company

            # 2️⃣ Current calendar year range
            current_year = date.today().year
            year_start = date(current_year, 1, 1)
            year_end = date(current_year, 12, 31)

            # 3️⃣ Fetch all company-defined leave types
            company_leave_types = CompanyLeaveType.objects.filter(company=company, active=True)

            # 4️⃣ Fetch employee's leave balances for each type
            balances = LeaveBalance.objects.filter(employee=employee).select_related("leave_type")

            # 5️⃣ Fetch approved leaves for current year
            approved_leaves = LeaveRequest.objects.filter(
                employee=employee,
                status__in=["HR Approved", "Admin Approved"],
                from_date__gte=year_start,
                to_date__lte=year_end
            ).select_related("leave_type")

            # 6️⃣ Calculate approved days per leave type
            approved_map = {}

            for leave in approved_leaves:
                leave_type_id = leave.leave_type_id
                days = leave.total_days or 0
                approved_map[leave_type_id] = approved_map.get(leave_type_id, 0) + days

            # 7️⃣ Build response breakdown
            leave_data = []
            total_allocated = total_used = 0

            for leave_type in company_leave_types:
                # Match balance record for this leave type
                balance = balances.filter(leave_type=leave_type).first()

                total = balance.total_days if balance else leave_type.default_days
                used = approved_map.get(leave_type.id, 0)
                remaining = max(total - used, 0)

                total_allocated += total
                total_used += used

                leave_data.append({
                    "leave_type": leave_type.name,
                    "code": leave_type.code,
                    "total_allocated": total,
                    "used_days": used,
                    "remaining_days": remaining,
                })

            # 8️⃣ Summary totals
            total_remaining = max(total_allocated - total_used, 0)
            total_leave_types = len(company_leave_types)

            # 9️⃣ Build final response
            summary = {
                "employee": f"{employee.first_name} {employee.last_name}",
                "company": company.company_name,
                "year": current_year,
                "total_leave_types": total_leave_types,
                "total_allocated": total_allocated,
                "total_used": total_used,
                "total_remaining": total_remaining,
                "leave_breakdown": leave_data,
            }

            return Response(summary, status=200)

        except Employee.DoesNotExist:
            return Response({"error": "Employee not found"}, status=404)
        except Exception as e:
            return Response({"error": str(e)}, status=500)
