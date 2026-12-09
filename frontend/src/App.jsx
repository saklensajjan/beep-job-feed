
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "https://beep-job-feed-kr1j.onrender.com/jobs";

function App() {
  const [jobs, setJobs] = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("All locations");
  const [fresherOnly, setFresherOnly] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the full dataset for statistics and city options.
  useEffect(() => {
    fetch(`${API_URL}?fresher_only=false`)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load job data");
        return response.json();
      })
      .then(setAllJobs)
      .catch(() => setAllJobs([]));
  }, []);

  // Fetch filtered jobs from FastAPI.
  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          fresher_only: String(fresherOnly),
        });

        if (city !== "All locations") params.set("city", city);
        if (search.trim()) params.set("q", search.trim());

        const response = await fetch(`${API_URL}?${params}`, {
          signal: controller.signal,
        });

        if (!response.ok) throw new Error("Unable to fetch jobs");

        setJobs(await response.json());
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("We couldn't load jobs. Please check your connection and try again.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, city, fresherOnly]);

  const cities = [
    "All locations",
    ...new Set(allJobs.map((job) => job.city).filter(Boolean).sort()),
  ];

  function resetFilters() {
    setSearch("");
    setCity("All locations");
    setFresherOnly(true);
  }

  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#">
          <span className="brand-mark">b.</span>
          <span>beep<span className="brand-green">jobs</span></span>
        </a>

        <nav className="nav-links">
          <a className="active" href="#jobs">Find jobs</a>
          <a href="#about">About</a>
        </nav>

        <a className="nav-action" href="#jobs">Explore opportunities <span>↗</span></a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="hero-label">
              <span className="status-dot"></span>
              YOUR NEXT CHAPTER STARTS HERE
            </div>

            <h1>Find work that<br /><span>moves you forward.</span></h1>

            <p>
              Discover opportunities from companies looking for fresh
              perspectives and ambitious talent.
            </p>

            <div className="hero-proof">
              <div className="proof-avatars">
                <span>J</span><span>A</span><span>S</span>
              </div>
              <span>Discover your next opportunity today</span>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="art-circle circle-one"></div>
            <div className="art-circle circle-two"></div>
            <div className="floating-note">
              <span className="note-icon">✦</span>
              <div>
                <strong>New opportunities</strong>
                <small>Start your next journey</small>
              </div>
            </div>
            <div className="floating-stat">
              <span>✧</span>
              <strong>{allJobs.length || "—"}</strong>
              <small>Job opportunities</small>
            </div>
          </div>
        </section>

        <section className="search-section" id="jobs">
          <div className="search-heading">
            <div>
              <span className="section-kicker">THE RIGHT ROLE IS OUT THERE</span>
              <h2>Explore opportunities</h2>
              <p>Find a role that fits your skills, goals and ambitions.</p>
            </div>
            <div className="total-jobs">
              <strong>{allJobs.length || "—"}</strong>
              <span>listed opportunities</span>
            </div>
          </div>

          <div className="search-panel">
            <label className="field search-field">
              <span className="field-icon">⌕</span>
              <span className="field-content">
                <small>WHAT ARE YOU LOOKING FOR?</small>
                <input
                  type="search"
                  placeholder="Job title or role..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </span>
            </label>

            <div className="field-divider"></div>

            <label className="field location-field">
              <span className="field-icon">⌖</span>
              <span className="field-content">
                <small>LOCATION</small>
                <select value={city} onChange={(event) => setCity(event.target.value)}>
                  {cities.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </span>
            </label>

            <button className="search-button" onClick={() => document.getElementById("job-results")?.scrollIntoView({ behavior: "smooth" })}>
              Find jobs <span>→</span>
            </button>
          </div>

          <div className="filter-row">
            <div className="filter-left">
              <span className="filter-caption">QUICK FILTER</span>
              <button
                className={`filter-chip ${fresherOnly ? "selected" : ""}`}
                onClick={() => setFresherOnly(!fresherOnly)}
              >
                <span className="chip-check">{fresherOnly ? "✓" : "+"}</span>
                Fresher friendly
              </button>
            </div>
            <button className="reset-button" onClick={resetFilters}>Reset filters ↺</button>
          </div>
        </section>

        <section className="results-section" id="job-results">
          <div className="results-heading">
            <div>
              <span className="section-kicker">CURATED FOR YOUR SEARCH</span>
              <h2>Latest opportunities</h2>
            </div>
            <span className="results-count">
              {loading ? "Searching..." : `${jobs.length} opportunities`}
            </span>
          </div>

          {loading ? (
            <div className="message-state">
              <div className="loader"></div>
              <p>Finding opportunities for you...</p>
            </div>
          ) : error ? (
            <div className="message-state">
              <span className="state-symbol">!</span>
              <h3>Something went wrong</h3>
              <p>{error}</p>
              <button className="retry-button" onClick={resetFilters}>Reset filters</button>
            </div>
          ) : jobs.length === 0 ? (
            <div className="message-state">
              <span className="state-symbol">⌕</span>
              <h3>No matching opportunities yet</h3>
              <p>Try another job title or location to discover more roles.</p>
              <button className="retry-button" onClick={resetFilters}>Clear all filters</button>
            </div>
          ) : (
            <div className="job-list">
              {jobs.map((job) => (
                <article className="job-card" key={job.id}>
                  <div className="company-avatar">
                    {(job.company || "J").charAt(0).toUpperCase()}
                  </div>

                  <div className="job-details">
                    <div className="job-topline">
                      <h3>{job.title}</h3>
                      <span className="job-id">#{job.id}</span>
                    </div>

                    <p className="company-name">{job.company}</p>

                    <div className="job-tags">
                      <span><span className="tag-icon">⌖</span>{job.city}</span>
                      <span><span className="tag-icon">◷</span>{job.experience || "Experience not specified"}</span>
                      <span><span className="tag-icon">▦</span>{job.posted_on || "Recently posted"}</span>
                    </div>
                  </div>

                  <a
                    className="apply-button"
                    href={job.url || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View job <span>↗</span>
                  </a>
                </article>
              ))}
            </div>
          )}

          <div className="results-footer">
            Showing {jobs.length} matching opportunities
          </div>
        </section>

        <section className="bottom-banner" id="about">
          <div>
            <span className="section-kicker">YOUR FUTURE, YOUR MOVE</span>
            <h2>Good things start with a new opportunity.</h2>
            <p>Take the next step in your career with Beep Jobs.</p>
          </div>
          <a href="#jobs">Explore jobs <span>→</span></a>
        </section>
      </main>

      <footer className="footer">
        <a className="brand" href="#">
          <span className="brand-mark">b.</span>
          <span>beep<span className="brand-green">jobs</span></span>
        </a>
        <span>Find your next opportunity.</span>
        <span>© 2026 Beep Jobs</span>
      </footer>
    </div>
  );
}

export default App;
