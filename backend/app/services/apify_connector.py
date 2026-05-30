import logging
from typing import Optional
from apify_client import ApifyClient
from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


class ApifyConnector:
    def __init__(self):
        if not settings.APIFY_API_TOKEN:
            raise RuntimeError(
                "APIFY_API_TOKEN is not configured. "
                "Please set it in your .env file. "
                "Get a token at https://console.apify.com/account/integrations"
            )
        self.client = ApifyClient(settings.APIFY_API_TOKEN)
        self.actor_id = settings.APIFY_ACTOR_ID

    def search_jobs(
        self,
        query: str,
        location: Optional[str] = None,
        job_type: Optional[str] = None,
        limit: int = 25,
    ) -> list:
        run_input = {
            "searchUrl": self._build_search_url(query, location, job_type),
            "maxItems": limit,
        }

        logger.info(f"Starting Apify actor {self.actor_id} with query='{query}', location='{location}'")

        try:
            run = self.client.actor(self.actor_id).call(run_input=run_input)
            results = []
            for item in self.client.dataset(run["defaultDatasetId"]).iterate_items():
                job = self._normalize_job(item)
                if job:
                    results.append(job)
            logger.info(f"Apify returned {len(results)} jobs")
            return results
        except Exception as e:
            logger.error(f"Apify actor run failed: {e}")
            raise RuntimeError(f"Job search failed: {e}")

    def fetch_actor_results(self, run_id: str) -> list:
        try:
            run = self.client.run(run_id).get()
            if not run:
                return []
            results = []
            for item in self.client.dataset(run["defaultDatasetId"]).iterate_items():
                job = self._normalize_job(item)
                if job:
                    results.append(job)
            return results
        except Exception as e:
            logger.error(f"Failed to fetch actor results: {e}")
            raise RuntimeError(f"Failed to fetch results: {e}")

    def _build_search_url(self, query: str, location: Optional[str], job_type: Optional[str]) -> str:
        from urllib.parse import quote
        base = "https://www.linkedin.com/jobs/search/?"
        params = [f"keywords={quote(query)}"]
        if location:
            params.append(f"location={quote(location)}")
        if job_type:
            type_map = {
                "full-time": "F",
                "part-time": "P",
                "contract": "C",
                "internship": "I",
                "temporary": "T",
                "remote": "2",
                "onsite": "1",
                "hybrid": "3",
            }
            code = type_map.get(job_type.lower(), "")
            if code and job_type.lower() in ("remote", "onsite", "hybrid"):
                params.append(f"f_WT={code}")
            elif code:
                params.append(f"f_JT={code}")
        return base + "&".join(params)

    def _fix_linkedin_url(self, url: str) -> str:
        """Convert LinkedIn API URLs to proper job view URLs."""
        import re
        # Match patterns like /jobs-guest/jobs/api/jobPosting/4318517031
        match = re.search(r'jobPosting/(\d+)', url)
        if match:
            job_id = match.group(1)
            return f"https://www.linkedin.com/jobs/view/{job_id}/"

        # Match patterns with just job ID
        match = re.search(r'/jobs/(\d+)', url)
        if match:
            job_id = match.group(1)
            return f"https://www.linkedin.com/jobs/view/{job_id}/"

        # Also handle raw job IDs in the URL
        if "linkedin.com" in url and "/api/" in url:
            match = re.search(r'/(\d{5,})', url)
            if match:
                return f"https://www.linkedin.com/jobs/view/{match.group(1)}/"

        return url

    def _normalize_job(self, raw: dict) -> Optional[dict]:
        # Support multiple actor output formats
        apply_url = (
            raw.get("jobUrl")
            or raw.get("applyUrl")
            or raw.get("link")
            or raw.get("url")
        )
        title = raw.get("title") or raw.get("jobTitle")
        company = raw.get("company") or raw.get("companyName")

        if not apply_url or not title or not company:
            return None

        # Fix LinkedIn API URLs to proper view URLs
        apply_url = self._fix_linkedin_url(apply_url)

        return {
            "source": "linkedin",
            "title": title,
            "company": company,
            "location": raw.get("location") or raw.get("place", ""),
            "description": raw.get("descriptionText") or raw.get("description", ""),
            "apply_url": apply_url,
            "posted_date": raw.get("postedAt") or raw.get("postedDate") or raw.get("publishedAt"),
            "job_type": raw.get("workType") or raw.get("employmentType") or raw.get("jobType"),
            "skills_required": raw.get("skills") or [],
            "salary": raw.get("salary"),
            "seniority": raw.get("seniority"),
            "applicants_count": raw.get("applicantsCount"),
        }
