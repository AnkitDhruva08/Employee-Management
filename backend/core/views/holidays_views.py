from rest_framework.views import APIView
from datetime import date
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from core.models import Company, Employee, Holiday
from core.serializers import HolidaysSerializer
from django.contrib.auth import get_user_model 
import logging

logger = logging.getLogger(__name__)

# User Model
User = get_user_model()

class HolidaysViewset(APIView):
    """
    Handles CRUD operations for company holidays.
    - Only company users or Admin employees (role_id=1) can add/update holidays.
    - Prevents duplicate holidays per company per year.
    """
    permission_classes = [IsAuthenticated]

    # 1️⃣ Retrieve all holidays
    def get(self, request, *args, **kwargs):
        email = request.user.email
        company_id = None

        try:
            if Company.objects.filter(email=email).exists():
                # Company user
                company_data = Company.objects.get(email=email)
                company_id = company_data.id
            else:
                # Employee user
                employee = Employee.objects.get(company_email=email)
                company_id = employee.company_id
        except (Company.DoesNotExist, Employee.DoesNotExist):
            return Response({'error': 'User or company not found.'}, status=status.HTTP_404_NOT_FOUND)

        holidays = Holiday.objects.filter(active=True, company_id=company_id).order_by("date")
        serializer = HolidaysSerializer(holidays, many=True)

        return Response({
            "count": len(holidays),
            "results": serializer.data
        }, status=status.HTTP_200_OK)

    # 2️⃣ Add a new holiday (only company or admin role_id=1)
    def post(self, request, *args, **kwargs):
        user = request.user
        email = user.email

        company_id = None
        role_id = None

        # Determine company and role
        if user.is_company:
            company = Company.objects.filter(email=email).first()
            if not company:
                return Response({'error': 'Company not found.'}, status=status.HTTP_404_NOT_FOUND)
            company_id = company.id

        elif user.is_employee:
            employee = Employee.objects.filter(company_email=email).first()
            if not employee:
                return Response({'error': 'Employee not found.'}, status=status.HTTP_404_NOT_FOUND)
            company_id = employee.company_id
            role_id = employee.role_id

        else:
            return Response({'error': 'Unauthorized user type.'}, status=status.HTTP_403_FORBIDDEN)

        # Check permission
        if not (user.is_company or role_id == 1):
            return Response({'error': 'Only company or admin (role_id=1) can add holidays.'}, status=status.HTTP_403_FORBIDDEN)

        # Extract and validate date
        holiday_date_str = request.data.get("date")
        if not holiday_date_str:
            return Response({'error': 'Date is required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            holiday_date = date.fromisoformat(holiday_date_str)
        except ValueError:
            return Response({'error': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)

        holiday_name = request.data.get("name", "").strip()
        if not holiday_name:
            return Response({'error': 'Holiday name is required.'}, status=status.HTTP_400_BAD_REQUEST)

        holiday_year = holiday_date.year

        # 🔍 Check duplicate date
        if Holiday.objects.filter(company_id=company_id, date=holiday_date).exists():
            return Response(
                {'error': f"Holiday already exists on {holiday_date.strftime('%Y-%m-%d')}."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 🔍 Check duplicate name in same year (case-insensitive)
        if Holiday.objects.filter(
            company_id=company_id,
            name__iexact=holiday_name,
            date__year=holiday_year
        ).exists():
            return Response(
                {'error': f"Holiday named '{holiday_name}' already exists for year {holiday_year}."},
                status=status.HTTP_400_BAD_REQUEST
            )


        # Save new holiday
        data = request.data.copy()
        data["company"] = company_id
        data["created_by"] = user.id
        data["updated_by"] = user.id

        serializer = HolidaysSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        logger.debug("%s %s", "Holiday serializer errors:", serializer.errors)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # 3️⃣ Update holiday (only company or admin role_id=1)
    def put(self, request, pk=None, *args, **kwargs):
        user = request.user
        email = user.email

        company_id = None
        role_id = None

        if user.is_company:
            company = Company.objects.filter(email=email).first()
            if not company:
                return Response({'error': 'Company not found.'}, status=status.HTTP_404_NOT_FOUND)
            company_id = company.id

        elif user.is_employee:
            employee = Employee.objects.filter(company_email=email).first()
            if not employee:
                return Response({'error': 'Employee not found.'}, status=status.HTTP_404_NOT_FOUND)
            company_id = employee.company_id
            role_id = employee.role_id

        else:
            return Response({'error': 'Unauthorized user type.'}, status=status.HTTP_403_FORBIDDEN)

        # Permission check
        if not (user.is_company or role_id == 1):
            return Response({'error': 'Only company or admin (role_id=1) can update holidays.'}, status=status.HTTP_403_FORBIDDEN)

        # Retrieve holiday
        try:
            holiday = Holiday.objects.get(pk=pk, company_id=company_id)
        except Holiday.DoesNotExist:
            return Response({'error': 'Holiday not found.'}, status=status.HTTP_404_NOT_FOUND)

        # Validate duplicate date when updating
        new_date_str = request.data.get("date")
        if new_date_str:
            try:
                new_date = date.fromisoformat(new_date_str)
                if Holiday.objects.filter(company_id=company_id, date=new_date).exclude(id=holiday.id).exists():
                    return Response(
                        {'error': f"Holiday already exists for {new_date.strftime('%Y-%m-%d')}."},
                        status=status.HTTP_400_BAD_REQUEST
                    )
            except ValueError:
                return Response({'error': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)

        # Update record
        data = request.data.copy()
        data["company"] = company_id
        data["updated_by"] = user.id

        serializer = HolidaysSerializer(holiday, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_200_OK)

        logger.debug("%s %s", "Holiday serializer errors:", serializer.errors)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    