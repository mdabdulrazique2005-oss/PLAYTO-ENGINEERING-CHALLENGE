from django.urls import path
from .views import feed, like, leaderboard, signup, create_post, create_comment
from rest_framework.authtoken.views import obtain_auth_token

urlpatterns = [
    path("feed/", feed),
    path("like/", like),
    path("leaderboard/", leaderboard),
    path("login/", obtain_auth_token),
    path("signup/", signup),
    path("create-post/", create_post),
    path("create-comment/", create_comment),
]
