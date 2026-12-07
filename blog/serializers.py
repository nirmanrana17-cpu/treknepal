from rest_framework import serializers

from treks.models import Trek
from .models import Category, Post, Comment


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug"]
        read_only_fields = ["slug"]


class CommentSerializer(serializers.ModelSerializer):
    user = serializers.ReadOnlyField(source="user.username")

    class Meta:
        model = Comment
        fields = ["id", "user", "body", "created_at"]


class PostSerializer(serializers.ModelSerializer):
    author = serializers.ReadOnlyField(source="author.username")
    category = serializers.SlugRelatedField(
        slug_field="slug", queryset=Category.objects.all()
    )
    category_name = serializers.CharField(source="category.name", read_only=True)
    related_trek = serializers.SlugRelatedField(
        slug_field="slug", queryset=Trek.objects.all(),
        required=False, allow_null=True,
    )
    comment_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Post
        fields = [
            "title", "slug", "excerpt", "body", "cover_image", "status",
            "published_at", "tags", "category", "category_name", "author",
            "related_trek", "comment_count",
        ]
        read_only_fields = ["slug", "published_at"]