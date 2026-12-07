from django.urls import path
from . import views

urlpatterns = [
    path("", views.HomeView.as_view(), name="home"),
    path("treks/", views.TrekListView.as_view(), name="trek-list"),
    path("treks/<slug:slug>/", views.TrekDetailView.as_view(), name="trek-detail"),
    path("blog/", views.BlogListView.as_view(), name="blog-list"),
    path("blog/<slug:slug>/", views.PostDetailView.as_view(), name="post-detail"),
        path("login/", views.LoginView.as_view(), name="login"),
]