import asyncio
from crawl4ai import AsyncWebCrawler
from crawl4ai.async_configs import CrawlerRunConfig

USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"

# Shared configuration for aggressive DOM noise reduction
scraper_config = CrawlerRunConfig(
    page_timeout=15000,
    user_agent=USER_AGENT,
    excluded_tags=['nav', 'footer', 'aside', 'header', 'script', 'style', 'noscript'],
    excluded_selector='.cookie-banner, .consent-popup, .newsletter-signup, [role="navigation"], [role="banner"]',
    only_text=False
)

def smart_trim(text: str, max_chars: int = 4000) -> str:
    """
    Top & Tail trimmer: Keeps the first 3000 chars (hero/products) and last 1000 chars (reviews/info),
    cutting out the bloated middle to reduce token weight while preserving context.
    """
    if not text:
        return ""
    if len(text) <= max_chars:
        return text
    return text[:3000] + "\n\n...[CONTENT TRIMMED]...\n\n" + text[-1000:]


async def scrape_url(url: str) -> dict:
    """
    Scrapes a single URL and returns the markdown content.
    Caps the markdown content to 4000 characters using Top & Tail to prevent token overflow.
    """
    try:
        async with AsyncWebCrawler(verbose=False) as crawler:
            result = await crawler.arun(url=url, config=scraper_config)
            return {
                "url": url,
                "markdown_content": smart_trim(result.markdown),
                "success": result.success
            }
    except Exception as e:
        print(f"Error scraping {url}: {e}")
        return {
            "url": url,
            "markdown_content": "",
            "success": False
        }

async def scrape_multiple(urls: list[str]) -> list[dict]:
    """
    Scrapes multiple URLs concurrently with structured fail-safes.
    """
    results = []
    try:
        async with AsyncWebCrawler(verbose=False) as crawler:
            async def fetch(u):
                try:
                    res = await crawler.arun(url=u, config=scraper_config)
                    return {
                        "url": u,
                        "markdown_content": smart_trim(res.markdown),
                        "success": res.success
                    }
                except Exception as e:
                    print(f"Error scraping {u}: {e}")
                    return {
                        "url": u,
                        "markdown_content": "",
                        "success": False
                    }
            
            tasks = [fetch(u) for u in urls]
            results = await asyncio.gather(*tasks)
    except Exception as e:
        print(f"Crawler initialization error: {e}")
        results = [{"url": u, "markdown_content": "", "success": False} for u in urls]
        
    return results
