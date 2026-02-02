from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly, AllowAny
from rest_framework.response import Response
from django.db import transaction
from django.db.models import F, Sum
from django.contrib.contenttypes.models import ContentType
from django.utils.timezone import now
from datetime import timedelta

from .models import Post, Comment, Like, KarmaTransaction
from .utils import build_comment_tree
from django.contrib.auth.models import User


@api_view(["GET"])
@permission_classes([IsAuthenticatedOrReadOnly])
def feed(request):
    # Better approach with Prefetch object to ensure sorting and select_related on comments too
    from django.db.models import Prefetch
    
    posts = Post.objects.all().select_related("author").prefetch_related(
        Prefetch(
            "comments",
            queryset=Comment.objects.select_related("author").order_by("created_at")
        )
    ).order_by("-created_at")  # Order posts by newest first

    data = []
    for post in posts:
        # all_comments is now efficient/cached
        all_comments = list(post.comments.all())
        tree = build_comment_tree(all_comments)
        data.append({
            "id": post.id,
            "content": post.content,
            "like_count": post.like_count,
            "comment_count": len(all_comments), # Global reflection of activity
            "author": {
                "id": post.author.id,
                "username": post.author.username
            },
            "comments": serialize_comments(tree)
        })

    return Response(data)


def serialize_comments(comments):
    return [
        {
            "id": c.id,
            "post_id": c.post_id,
            "content": c.content,
            "like_count": c.like_count,
            "author": {
                "id": c.author.id,
                "username": c.author.username
            },
            "children": serialize_comments(getattr(c, "children", []))
        }
        for c in comments
    ]


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@transaction.atomic
def like(request):
    user = request.user

    obj_type = request.data.get("type")
    obj_id = request.data.get("id")

    model = Post if obj_type == "post" else Comment
    
    try:
        obj = model.objects.get(id=obj_id)
    except model.DoesNotExist:
         return Response({"error": "Object not found"}, status=404)

    ct = ContentType.objects.get_for_model(model)

    # Concurrency Fix: Use database constraint to handle race conditions
    # We try to create. If it fails due to UniqueConstraint, we know it's a duplicate.
    from django.db import IntegrityError
    
    try:
        Like.objects.create(user=user, content_type=ct, object_id=obj.id)
    except IntegrityError:
        return Response({"status": "already liked"})

    # If we get here, the like was successful.
    # Update count atomically
    model.objects.filter(id=obj.id).update(like_count=F("like_count") + 1)

    points = 5 if obj_type == "post" else 1
    KarmaTransaction.objects.create(
        user=obj.author,
        points=points,
        source=f"{obj_type}_like"
    )

    return Response({"status": "liked"})


@api_view(["GET"])
@permission_classes([AllowAny])
def leaderboard(request):
    last_24h = now() - timedelta(hours=24)

    data = (
        KarmaTransaction.objects
        .filter(created_at__gte=last_24h)
        .values("user__username")
        .annotate(karma=Sum("points"))
        .order_by("-karma")[:5]
    )

    return Response(data)


@api_view(["POST"])
@permission_classes([AllowAny])
def signup(request):
    username = request.data.get("username")
    password = request.data.get("password")
    if not username or not password:
        return Response({"error": "Username and password required"}, status=400)
    if User.objects.filter(username=username).exists():
        return Response({"error": "Username already taken"}, status=400)
    user = User.objects.create_user(username=username, password=password)
    from rest_framework.authtoken.models import Token
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "username": user.username})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_post(request):
    content = request.data.get("content")
    if not content:
        return Response({"error": "Content is required"}, status=400)
    
    post = Post.objects.create(author=request.user, content=content)
    return Response({
        "id": post.id,
        "content": post.content,
        "author": {"id": post.author.id, "username": post.author.username},
        "created_at": post.created_at
    }, status=201)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_comment(request):
    post_id = request.data.get("post_id")
    parent_id = request.data.get("parent_id")
    content = request.data.get("content")
    
    if not content or not post_id:
        return Response({"error": "Content and post_id are required"}, status=400)
        
    try:
        post = Post.objects.get(id=post_id)
    except Post.DoesNotExist:
        return Response({"error": "Post not found"}, status=404)
        
    parent = None
    if parent_id:
        try:
            parent = Comment.objects.get(id=parent_id)
        except Comment.DoesNotExist:
            return Response({"error": "Parent comment not found"}, status=404)
            
    comment = Comment.objects.create(
        post=post,
        author=request.user,
        parent=parent,
        content=content
    )
    
    return Response({
        "id": comment.id,
        "content": comment.content,
        "author": {"id": comment.author.id, "username": comment.author.username},
        "created_at": comment.created_at
    }, status=201)
