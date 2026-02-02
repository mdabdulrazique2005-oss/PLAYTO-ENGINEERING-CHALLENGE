from django.test import TestCase
from django.utils import timezone
from datetime import timedelta
from django.contrib.auth.models import User
from .models import KarmaTransaction
from rest_framework.test import APIClient

class LeaderboardTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user1 = User.objects.create_user(username="recent_hero")
        self.user2 = User.objects.create_user(username="ancient_hero")

    def test_leaderboard_only_counts_last_24h(self):
        # Transaction 1: Recent (1 hour ago) - Should count
        KarmaTransaction.objects.create(
            user=self.user1,
            points=100,
            source="test",
            # created_at is auto_now_add, so we might need to mock time or update it after creation
            # usually auto_now_add sets it on save, so we can override it if we save again or use objects.create and then update?
            # Actually, auto_now_add makes it a bit tricky to mock in create.
            # Best way doing it in Django test:
        )
        
        # Transaction 2: Old (25 hours ago) - Should NOT count
        # We need to hack the created_at because auto_now_add=True prevents manual setting on create usually,
        # but modern Django allows it if you pass it explicitly? Let's try.
        # If not, we update using .update() which bypasses save().
        
        t2 = KarmaTransaction.objects.create(
            user=self.user2,
            points=1000, # Big points, but old
            source="test"
        )
        # Update raw to bypass auto_now_add immutability if any
        KarmaTransaction.objects.filter(id=t2.id).update(created_at=timezone.now() - timedelta(hours=25))

        response = self.client.get("/api/leaderboard/")
        data = response.json()
        
        # We expect only user1 to be in the list, or at least user2 should have 0/not verifyable if we filter strict.
        # The view returns: .values("user__username").annotate(karma=Sum("points"))
        
        usernames = [d["user__username"] for d in data]
        self.assertIn("recent_hero", usernames)
        self.assertNotIn("ancient_hero", usernames)
