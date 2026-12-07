from django.contrib import admin
from .models import Trek, Review


@admin.register(Trek)
class TrekAdmin(admin.ModelAdmin):

    list_display = (
        'name',
        'region',
        'difficulty',
        'duration_days',
        'max_altitude_m',
        'created_at',
    )

    list_filter = ('region', 'difficulty')

    search_fields = ('name', 'region')

    prepopulated_fields = {
        'slug': ('name',)
    }


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):

    list_display = (
        'trek',
        'user',
        'rating',
        'created_at',
    )

    list_filter = ('rating', 'created_at')

    search_fields = ('trek__name', 'user__username')