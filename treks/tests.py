from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Trek

User = get_user_model()


class TrekAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user("hiker", password="pass12345")
        self.staff = User.objects.create_user(
            "staffer", password="pass12345", is_staff=True
        )
        self.trek = Trek.objects.create(
            name="Poon Hill Trek", region="Annapurna", difficulty="easy",
            duration_days=4, max_altitude_m=3210, best_season="Mar-May",
            description="A short, easy trek.",
        )
        Trek.objects.create(
            name="Everest Base Camp", region="Khumbu", difficulty="hard",
            duration_days=14, max_altitude_m=5545, best_season="Mar-May",
            description="A long, high trek.",
        )

    def test_visitor_can_list_treks(self):
        res = self.client.get("/api/v1/treks/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data["count"], 2)

    def test_filter_by_region(self):
        res = self.client.get("/api/v1/treks/?region=Khumbu")
        self.assertEqual(res.data["count"], 1)
        self.assertEqual(res.data["results"][0]["slug"], "everest-base-camp")

    def test_visitor_cannot_create_trek(self):
        res = self.client.post("/api/v1/treks/", {"name": "Hack"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_normal_user_cannot_create_trek(self):
        self.client.force_authenticate(self.user)
        res = self.client.post("/api/v1/treks/", {"name": "Hack"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_staff_can_create_trek(self):
        self.client.force_authenticate(self.staff)
        data = {
            "name": "Mardi Himal", "region": "Annapurna", "difficulty": "moderate",
            "duration_days": 5, "max_altitude_m": 4500,
            "best_season": "Oct-Nov", "description": "Ridge trek.",
        }
        res = self.client.post("/api/v1/treks/", data, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data["slug"], "mardi-himal")

    def test_review_needs_login_and_only_one_per_user(self):
        url = "/api/v1/treks/poon-hill-trek/reviews/"
        payload = {"rating": 4, "comment": "Lovely"}

        # not logged in
        res = self.client.post(url, payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

        # logged in: first review works, second is rejected
        self.client.force_authenticate(self.user)
        res = self.client.post(url, payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        res = self.client.post(url, payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_average_rating_is_calculated(self):
        self.client.force_authenticate(self.user)
        self.client.post("/api/v1/treks/poon-hill-trek/reviews/",
                         {"rating": 4}, format="json")
        self.client.force_authenticate(self.staff)
        self.client.post("/api/v1/treks/poon-hill-trek/reviews/",
                         {"rating": 2}, format="json")

        res = self.client.get("/api/v1/treks/poon-hill-trek/")
        self.assertEqual(res.data["average_rating"], 3.0)
        self.assertEqual(res.data["review_count"], 2)

    def test_jwt_login_returns_tokens(self):
        res = self.client.post(
            "/api/v1/auth/token/",
            {"username": "hiker", "password": "pass12345"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("access", res.data)
        self.assertIn("refresh", res.data)