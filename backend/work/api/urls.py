from rest_framework.routers import DefaultRouter

from .views import (
    ComponentViewSet,
    IssueViewSet,
    LabelViewSet,
    MyWorkViewSet,
    ProjectViewSet,
    SprintViewSet,
    VersionViewSet,
    WorkflowStatusViewSet,
)

router = DefaultRouter(trailing_slash=True)
router.register("projects", ProjectViewSet, basename="work-project")
router.register("issues", IssueViewSet, basename="work-issue")
router.register("sprints", SprintViewSet, basename="work-sprint")
router.register("statuses", WorkflowStatusViewSet, basename="work-status")
router.register("labels", LabelViewSet, basename="work-label")
router.register("components", ComponentViewSet, basename="work-component")
router.register("versions", VersionViewSet, basename="work-version")
router.register("my-work", MyWorkViewSet, basename="work-my-work")

urlpatterns = router.urls
