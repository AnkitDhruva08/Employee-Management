from pathlib import Path

from django.conf import settings
from django.http import FileResponse, Http404


def get_pdf(request, filename):
    """Serve a file from MEDIA_ROOT as PDF (path traversal outside MEDIA_ROOT is blocked)."""
    media_root = Path(settings.MEDIA_ROOT).resolve()
    file_path = (media_root / filename).resolve()
    if media_root not in file_path.parents or not file_path.is_file():
        raise Http404("File not found.")
    return FileResponse(open(file_path, "rb"), content_type="application/pdf")
