
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from jobfeed.feed import load, search

app = FastAPI(title="Beep Job Search API")

# Allow frontend applications to access the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://beep-job-feed-one.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Beep Job Search API is running",
        "jobs_endpoint": "/jobs",
        "docs": "/docs"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/jobs")
def get_jobs(
    city: str = None,
    q: str = None,
    fresher_only: bool = True
):
    jobs = load()

    results = search(
        jobs,
        city=city,
        role_contains=q,
        fresher_only=fresher_only
    )

    return results
