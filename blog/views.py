from django.db.models import Count, Q
from django_filters import rest_framework as django_filters
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from treks.permissions import IsStaffOrReadOnly
from .models import Category, Post
from .serializers import CategorySerializer, PostSerializer, CommentSerializer


class PostFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name="category__slug")
    related_trek = django_filters.CharFilter(field_name="related_trek__slug")

    class Meta:
        model = Post
        fields = ["category", "related_trek"]

class PostViewSet(viewsets.ModelViewSet):
    serializer_class = PostSerializer
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = "slug"
    filterset_class = PostFilter
    search_fields = ["title", "excerpt", "body", "tags"]
    ordering_fields = ["published_at", "comment_count"]

    def get_queryset(self):
        qs = (
            Post.objects
            .select_related("category", "author", "related_trek")
            .annotate(
                comment_count=Count(
                    "comments", filter=Q(comments__is_approved=True)
                )
            )
            .order_by("-published_at", "-id")
        )
        if not self.request.user.is_staff:
            qs = qs.filter(status="published")
        return qs

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=["get", "post"],
            permission_classes=[IsAuthenticatedOrReadOnly])
    def comments(self, request, slug=None):
        post = self.get_object()

        if request.method == "GET":
            qs = post.comments.filter(is_approved=True) \
                              .select_related("user").order_by("created_at")
            page = self.paginate_queryset(qs)
            return self.get_paginated_response(
                CommentSerializer(page, many=True).data
            )

        serializer = CommentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(post=post, user=request.user)
        return Response(
            {**serializer.data,
             "detail": "Comment submitted and waiting for approval."},
            status=status.HTTP_201_CREATED,
        )


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.order_by("name")
    serializer_class = CategorySerializer
    lookup_field = "slug"
    pagination_class = None