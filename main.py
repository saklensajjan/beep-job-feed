
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from jobfeed.feed import load, search

app = FastAPI(title="Beep Job Search API")

# Allow the React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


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
