
import re
from django.core.exceptions import ValidationError
from django.utils.translation import gettext as _
from django.core.validators import validate_email
from django.db import models
from django.contrib.auth import get_user_model
from django.conf import settings
from rest_framework.response import Response
from rest_framework import status
from core.models import Employee, Company, EmployeeDashboardLink, Event, HrDashboardLink, CompanyDashboardLink, LeaveRequest, BankDetails, NomineeDetails, EmergencyContact
from core.serializers import EmployeeDashboardLinkSerializer, HrDashboardLinkSerializer, CompanyDashboardLinkSerializer, EmployeeSerializer, BankDetailsSerializer, NomineeDetailsSerializer, EmergencyContactSerializer
from datetime import date
from django.shortcuts import get_object_or_404
import secrets
import string
import logging

logger = logging.getLogger(__name__)


# User Model
User = get_user_model()
# Email validation function 
def validate_email_address(email):
    try:
        # Check if the email is valid
        validate_email(email)
    except ValidationError:
        raise ValidationError(_("Invalid email address"))

    # Check if the email domain is allowed
    allowed_domains = getattr(settings, "ALLOWED_EMAIL_DOMAINS", [])
    domain = email.split('@')[1]
    if allowed_domains and domain not in allowed_domains:
        raise ValidationError(_("Email domain not allowed"))
    
    return True


#  function for check if employee have updated their profile or not
def is_profile_complete(employee_id):

    try:
        if not BankDetails.objects.filter(employee_id=employee_id, active=True).exists():
            return {
                "is_complete": False,
                "message": "Please complete your bank details to access full features.",
                "missing_sections": "Bank Details"
            }

        if not NomineeDetails.objects.filter(employee_id=employee_id, active=True).exists():
            return {
                "is_complete": False,
                "message": "Please complete your Nominee details to access full features.",
                "missing_sections": "Nominee Details"
            }

        if not EmergencyContact.objects.filter(employee_id=employee_id, active=True).exists():
            return {
                "is_complete": False,
                "message": "Please complete your Emergency Contact details to access full features.",
                "missing_sections": "Emergency Contact"
            }

        # if not OfficeDetails.objects.filter(employee_id=employee_id, active=True).exists():
        #     return {
        #         "is_complete": False,
        #         "message": "Please complete your Office Details to access full features.",
        #         "missing_sections": "Office Details"
        #     }

        # ✅ If everything is complete
        return {
            "is_complete": True,
            "message": "Profile is complete. You can access all features.",
            "missing_sections": None
        }

    except Exception as e:
        logger.error("%s %s", "Error checking profile:", e)
        return {
            "is_complete": False,
            "message": "An error occurred while checking profile completeness.",
            "error": str(e)
        }



# Function to check if the employee has completed their profile
def check_profile_completion(employee_id):
    try:
        employee = Employee.objects.get(id=employee_id)
        if employee.profile_complete:
            return True
        else:
            return False
    except Employee.DoesNotExist:
        return False
    except Exception as e:
        logger.error("%s %s", "Error in check_profile_completion:", str(e))
        return False








def get_user_by_email(email):
    return User.objects.filter(email=email).first()

def get_company_by_email(email):
    return Company.objects.filter(email=email, active=True).first()

def get_employee_by_email(email):
    return Employee.objects.filter(company_email=email).first()

def get_role_name(role_id):
    from core.models import Role
    return Role.objects.get(id=role_id).role_name if role_id else None






def generate_password(min_len=7, max_len=8):
    """
    Generate a secure random password between min_len and max_len.
    Ensures at least one lowercase, uppercase, digit and allowed special character (#, @, %).
    """
    if min_len < 4:
        raise ValueError("min_len must be at least 4 to include all required character types")

    length = secrets.choice(range(min_len, max_len + 1))

    LOWER = string.ascii_lowercase
    UPPER = string.ascii_uppercase
    DIGITS = string.digits
    SPECIAL = "#@%"   # ✅ only these special characters

    # Ensure at least one from each group
    password_chars = [
        secrets.choice(LOWER),
        secrets.choice(UPPER),
        secrets.choice(DIGITS),
        secrets.choice(SPECIAL),
    ]

    # Fill remaining with random from all groups
    all_chars = LOWER + UPPER + DIGITS + SPECIAL
    for _ in range(length - len(password_chars)):
        password_chars.append(secrets.choice(all_chars))

    # Shuffle securely
    secrets.SystemRandom().shuffle(password_chars)
    return "".join(password_chars)
