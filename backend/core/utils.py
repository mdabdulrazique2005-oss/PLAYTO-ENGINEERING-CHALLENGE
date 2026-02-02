def build_comment_tree(comments):
    mapping = {c.id: c for c in comments}
    roots = []

    for c in comments:
        if c.parent_id:
            parent = mapping.get(c.parent_id)
            if parent:
                parent.children = getattr(parent, "children", [])
                parent.children.append(c)
        else:
            roots.append(c)

    return roots
