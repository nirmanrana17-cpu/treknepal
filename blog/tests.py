from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Category, Post, Comment

User = get_user_model()


class BlogAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user("reader", password="pass12345")
        self.staff = User.objects.create_user(
            "writer", password="pass12345", is_staff=True
        )
        self.category = Category.objects.create(name="Trekking")
        self.published = Post.objects.create(
            title="Live Post", excerpt="Short", body="Body text",
            status="published", category=self.category, author=self.staff,
        )
        self.draft = Post.objects.create(
            title="Secret Draft", excerpt="Short", body="Body text",
            status="draft", category=self.category, author=self.staff,
        )

    def test_public_sees_only_published_posts(self):
        res = self.client.get("/api/v1/posts/")
        slugs = [p["slug"] for p in res.data["results"]]
        self.assertIn("live-post", slugs)
        self.assertNotIn("secret-draft", slugs)

    def test_public_cannot_open_draft_by_url(self):
        res = self.client.get("/api/v1/posts/secret-draft/")
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_staff_can_see_drafts(self):
        self.client.force_authenticate(self.staff)
        res = self.client.get("/api/v1/posts/secret-draft/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_new_comment_is_hidden_until_approved(self):
        url = "/api/v1/posts/live-post/comments/"
        self.client.force_authenticate(self.user)
        res = self.client.post(url, {"body": "Nice post"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)

        # still hidden from the public list
        res = self.client.get(url)
        self.assertEqual(res.data["count"], 0)

        # staff approve it, now it shows
        Comment.objects.update(is_approved=True)
        res = self.client.get(url)
        self.assertEqual(res.data["count"], 1)

    def test_comment_needs_login(self):
        res = self.client.post(
            "/api/v1/posts/live-post/comments/", {"body": "Hi"}, format="json"
        )
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)