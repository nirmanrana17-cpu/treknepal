from django.contrib import admin
from .models import Category, Post, Comment


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):

    list_display = ('name', 'slug')

    search_fields = ('name',)

    prepopulated_fields = {
        'slug': ('name',)
    }


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):

    list_display = (
        'title',
        'category',
        'author',
        'status',
        'published_at',
    )

    list_filter = ('status', 'category')

    search_fields = ('title', 'body')

    prepopulated_fields = {
        'slug': ('title',)
    }


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):

    list_display = (
        'post',
        'user',
        'is_approved',
        'created_at',
    )

    list_filter = ('is_approved', 'created_at')

    search_fields = ('body', 'user__username')

    list_editable = ('is_approved',)