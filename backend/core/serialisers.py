from rest_framework import serializers
from .models import Post, Comment


class CommentSerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ("id", "content", "author", "like_count", "children")

    def get_children(self, obj):
        return CommentSerializer(
            getattr(obj, "children", []), many=True
        ).data


class PostSerializer(serializers.ModelSerializer):
    comments = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = ("id", "content", "author", "like_count", "comments")

    def get_comments(self, obj):
        return CommentSerializer(obj.comment_tree, many=True).data
