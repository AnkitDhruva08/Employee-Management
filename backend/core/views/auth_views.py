from django.conf import settings
from itertools import count
import re
from django.db import transaction
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
import uuid
import string
import random
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.hashers import make_password
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.decorators import permission_classes, api_view
from core.serializers import CompanySerializer, UserSerializer
from core.models import Company, Employee, Notification, PasswordResetToken
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth import get_user_model
from datetime import datetime
from core.models import Attendance
from rest_framework_simplejwt.authentication import JWTAuthentication
from django.core.mail import send_mail
import traceback
from django.utils.timezone import now
from datetime import timedelta
import json
from core.tasks import send_email_task
import logging

logger = logging.getLogger(__name__)
# User Model
User = get_user_model() 

#  Company Registration Views 
class CompanyRegisterView(APIView):
    permission_classes = [AllowAny]

    @transaction.atomic  # ensures rollback if anything fails
    def post(self, request, *args, **kwargs):
        try:
            company_data = request.data.dict()
            email = company_data.pop('email', None)
            default_password = company_data.pop('password', None)
            company_name = company_data.get('company_name')
            contact_number = company_data.get('contact_number')

            # ✅ Basic validations
            if not email or not default_password:
                return Response(
                    {"error": "Email and Password are required."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if User.objects.filter(email=email).exists():
                return Response(
                    {"error": "This email is already registered. Please use a different email."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if Company.objects.filter(contact_number=contact_number).exists():
                return Response(
                    {"error": "This contact number is already registered with another company."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # ✅ Create User
            user = User.objects.create(
                username=company_name,
                email=email,
                password=make_password(default_password),
                is_company=True
            )

            # ✅ Prepare company fields
            allowed_fields = [
                'company_name', 'team_size', 'street_address', 'city',
                'state_province', 'zip_code', 'country', 'contact_number'
            ]
            company_fields = {k: v for k, v in company_data.items() if k in allowed_fields}
            company_fields['email'] = email  # always include email

            profile_image = request.FILES.get('company_logo')
            if profile_image:
                company_fields['profile_image'] = profile_image

            # ✅ Create Company
            company = Company.objects.create(
                user=user,
                created_by=user,
                updated_by=user,
                **company_fields
            )

            # ✅ Notify superuser
            try:
                super_user = User.objects.get(is_superuser=True)
                Notification.objects.create(
                    user=super_user,
                    message=f"Company '{company_name}' has been registered successfully.",
                    notification_type="company",
                    url=f"/companies/{company.id}/"
                )
                super_user_email = super_user.email
            except User.DoesNotExist:
                super_user_email = None

            if super_user_email:
                subject = f"🚀 New Company Registered: {company_name}"
                message = (
                    f"A new company has registered in the system.\n\n"
                    f"Company Name: {company_name}\n"
                    f"Email: {email}\n"
                    f"Company ID: {company.company_id}\n"
                )
                send_email_task.delay(subject, message, super_user_email)

            # ✅ Send welcome email to company
            company_subject = f"🎉 Welcome {company_name} to Employee Management System!"
            company_message = (
                f"Dear {company_name},\n\n"
                f"Your company has been successfully registered.\n\n"
                f"🔐 Login Credentials:\n"
                f"🌐 Portal: {settings.FRONTEND_LOGIN_URL}\n"
                f"📧 Email: {email}\n"
                f"🔑 Temporary Password: {default_password}\n"
                f"🏷 Company ID: {company.company_id}\n\n"
                f"👉 Please change your password after first login.\n\n"
                f"Best Regards,\n💼 Support Team"
            )
            send_email_task.delay(company_subject, company_message, email)

            # ✅ JWT Tokens
            refresh = RefreshToken.for_user(user)

            # ✅ Response
            serializer = CompanySerializer(company)
            return Response({
                'message': '🎉 Company registered successfully!',
                'status': 201,
                'data': {
                    **serializer.data,
                    'company_email': company.email,
                    'company_id': company.company_id
                },
                'is_company': True,
                'tokens': {
                    'access': str(refresh.access_token),
                    'refresh': str(refresh)
                }
            }, status=status.HTTP_201_CREATED)

        except Exception as e:
            logger.error("%s %s", "Exception Traceback:\n", traceback.format_exc())
            return Response(
                {"error": "Something went wrong while registering. Please try again later."},
                status=status.HTTP_400_BAD_REQUEST
            )


#  Login views Based on role and also for organization

class LoginLogoutView(APIView):
    """
    Handles login (POST) and logout (DELETE), and tracks attendance using time_logs.
    """

    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")

        if not email or not password:
            return Response({"error": "Email and password required"}, status=status.HTTP_400_BAD_REQUEST)

        # 🔹 Validate user existence
        try:
            user = User.objects.get(email=email)
            if not user.is_active:
                return Response({"error": "This account has been deleted"}, status=status.HTTP_403_FORBIDDEN)
        except User.DoesNotExist:
            return Response({"error": "Invalid email or user does not exist"}, status=status.HTTP_404_NOT_FOUND)

        # 🔹 Authenticate
        user = authenticate(request, email=email, password=password)
        if not user:
            return Response({"error": "Invalid password"}, status=status.HTTP_401_UNAUTHORIZED)

        login(request, user)
        refresh = RefreshToken.for_user(user)

        today = now().date()

        company_id = None
        employee_id = None
        employee = None
        company = None

        # 🔹 Company login
        if user.is_company:
            company = Company.objects.filter(user_id=user.id, active=True).first()
            if not company:
                return Response({'error': 'Company not found or inactive.'}, status=404)
            company_id = company.id

        # 🔹 Employee login
        elif user.is_employee:
            employee = Employee.objects.filter(user_id=user.id, active=True).first()
            if not employee:
                return Response({'error': 'Employee not found or inactive.'}, status=404)

            company = Company.objects.filter(id=employee.company_id, active=True).first()
            if not company:
                return Response({'error': 'Company not found or inactive.'}, status=404)

            company_id = employee.company_id
            employee_id = employee.id

            # 🔹 Attendance tracking
            attendance, created = Attendance.objects.get_or_create(
                employee=employee,
                company=company,
                date=today
            )
            logs = attendance.time_logs or []
            logs.append({"check_in": now().isoformat()})
            attendance.time_logs = logs
            attendance.save()

        # 🔹 Role info
        role_data = Employee.objects.filter(company_email=email).values('role_id').first()
        role_id = role_data['role_id'] if role_data else None

        return Response({
            "message": "Login successful!",
            "status": 200,
            "role_id": role_id,
            "is_company": user.is_company,
            "is_superuser": user.is_superuser,
            "tokens": {
                "access": str(refresh.access_token),
                "refresh": str(refresh)
            },
            "session": "User session created successfully"
        }, status=status.HTTP_200_OK)


    def delete(self, request):
        user = request.user if request.user.is_authenticated else None

        if not user:
            return Response({"error": "User not authenticated"}, status=status.HTTP_401_UNAUTHORIZED)

        today = now().date()

        # 🔹 Attendance only for employees (not companies/superusers)
        if user.is_employee and not user.is_superuser and not user.is_company:
            try:
                emp_data = Employee.objects.get(user_id=user.id, active=True)
                attendance = Attendance.objects.get(employee=emp_data, date=today)

                logs = attendance.time_logs or []

                # 🔹 Find last check_in without check_out
                for entry in reversed(logs):
                    if "check_in" in entry and "check_out" not in entry:
                        entry["check_out"] = now().isoformat()
                        break
                else:
                    # no check_in found, still log checkout
                    logs.append({"check_out": now().isoformat()})

                attendance.time_logs = logs

                # 🔹 Recalculate total duration
                total = timedelta()
                for entry in logs:
                    if "check_in" in entry and "check_out" in entry:
                        check_in = datetime.fromisoformat(entry["check_in"])
                        check_out = datetime.fromisoformat(entry["check_out"])
                        total += check_out - check_in

                attendance.total_duration = total
                attendance.save()

            except (Employee.DoesNotExist, Attendance.DoesNotExist):
                return Response({"message": "No attendance record found for today."}, status=status.HTTP_404_NOT_FOUND)

        # 🔹 Always logout user
        logout(request)
        return Response({"message": "Logout successful!"}, status=status.HTTP_200_OK)







def generate_random_password(length=12):
    """Generate a secure random password."""
    chars = string.ascii_letters + string.digits + string.punctuation
    return ''.join(random.choice(chars) for _ in range(length))

class ForgotPasswordView(APIView):
    """
    Handles forgot password by generating a temporary password,
    updating the user's password, and sending it via email.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email")
        logger.debug("%s %s", 'Email coming from frontend:', email)

        if not email:
            return Response({"error": "Email is required"}, status=400)

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"error": "User with this email does not exist"}, status=404)

        # Generate a random temporary password
        temp_password = generate_random_password()
        logger.debug("%s %s", 'temp_password =<<<>>', temp_password)
        user.password = make_password(temp_password)
        logger.debug("%s %s", 'user.password  ==<<>>', user.password)
        user.save()

        # Prepare email content
        subject = f"🔐 Password Reset for {user.username}"
        message = (
            f"Hello {user.username},\n\n"
            f"Your password has been reset successfully. Here are your temporary credentials:\n\n"
            f"🌐 Portal: {settings.FRONTEND_LOGIN_URL}\n"
            f"📧 Email: {email}\n"
            f"🔑 Temporary Password: {temp_password}\n\n"
            f"👉 Please change your password after logging in.\n\n"
            f"Best Regards,\n💼 Support Team"
        )

        # Send email (can also use a Celery task)
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [email],
            fail_silently=False,
        )

        return Response(
            {"message": "Temporary password has been sent to your email."}, status=200
        )


class ChangePasswordView(APIView):
    """
    Allows authenticated users to change their password with validation rules.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        current_password = request.data.get("currentPassword")
        new_password = request.data.get("password")
        confirm_password = request.data.get("confirmPassword")

        # Basic checks
        if not current_password:
            return Response({"error": "Current password is required"}, status=400)
        if not new_password:
            return Response({"error": "New password is required"}, status=400)
        if not confirm_password:
            return Response({"error": "Please confirm your new password"}, status=400)
        if new_password != confirm_password:
            return Response({"error": "New password and confirmation do not match"}, status=400)
        if not user.check_password(current_password):
            return Response({"error": "Current password is incorrect"}, status=400)
        if current_password == new_password:
            return Response({"error": "New password must be different from current password"}, status=400)

        # Password complexity rules
        if len(new_password) < 8:
            return Response({"error": "Password must be at least 8 characters long"}, status=400)
        if not re.search(r"[A-Z]", new_password):
            return Response({"error": "Password must contain at least one uppercase letter"}, status=400)
        if not re.search(r"[a-z]", new_password):
            return Response({"error": "Password must contain at least one lowercase letter"}, status=400)
        if not re.search(r"[0-9]", new_password):
            return Response({"error": "Password must contain at least one number"}, status=400)
        if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", new_password):
            return Response({"error": "Password must contain at least one special character"}, status=400)

        # Update password
        user.password = make_password(new_password)
        user.save()

        # Optional: send confirmation email
        subject = f"✅ Password Updated for {user.username}"
        message = (
            f"Hello {user.username},\n\n"
            f"Your password has been successfully updated.\n\n"
            f"🌐 Portal: {settings.FRONTEND_LOGIN_URL}\n"
            f"📧 Email: {user.email}\n\n"
            f"🔒 Keep your password safe and secure.\n\n"
            f"Best Regards,\n💼 Support Team"
        )
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [user.email],
            fail_silently=False,
        )

        return Response({"message": "Password updated successfully"}, status=200)
