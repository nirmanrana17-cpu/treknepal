from django.views.generic import TemplateView


class HomeView(TemplateView):
    template_name = "home.html"


class TrekListView(TemplateView):
    template_name = "treks/list.html"


class TrekDetailView(TemplateView):
    template_name = "treks/detail.html"   # receives `slug` from the URL


class BlogListView(TemplateView):
    template_name = "blog/list.html"


class PostDetailView(TemplateView):
    template_name = "blog/detail.html"    # receives `slug` from the URL

class LoginView(TemplateView):
    template_name = "login.html"