from fastapi import FastAPI
from app.api.routes import comments, posts, users, auth


app = FastAPI(title="Blog")

app.include_router(users.router)
app.include_router(posts.router)
app.include_router(comments.router)
app.include_router(auth.router)

@app.get("/health")
def health():
    return {"status": "ok"}
