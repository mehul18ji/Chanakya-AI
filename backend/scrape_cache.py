import json
import asyncio
from pathlib import Path
from datetime import datetime
import scraper

STORAGE_PATH = Path(__file__).parent / "storage" / "scraped_cache.json"
LEDGER_PATH = Path(__file__).parent / "storage" / "competitor_ledger.json"

async def prescrape_all_competitors():
    """
    Called on server startup. Loads all competitor URLs from the ledger,
    scrapes them concurrently, and writes results to scraped_cache.json.
    """
    try:
        print("Starting pre-scrape of all competitors...")
        with open(LEDGER_PATH, "r") as f:
            ledger = json.load(f)
            
        urls_to_scrape = []
        competitor_ids = []
        for cid, data in ledger.items():
            if "website_url" in data:
                urls_to_scrape.append(data["website_url"])
                competitor_ids.append(cid)
        
        if not urls_to_scrape:
            print("No URLs found to scrape.")
            return

        results = await scraper.scrape_multiple(urls_to_scrape)
        
        cache_data = {}
        timestamp = datetime.utcnow().isoformat() + "Z"
        
        for i, cid in enumerate(competitor_ids):
            res = results[i] if i < len(results) else {"success": False, "markdown_content": ""}
            cache_data[cid] = {
                "url": res.get("url", ""),
                "markdown_content": res.get("markdown_content", ""),
                "success": res.get("success", False),
                "scraped_at": timestamp
            }
            
        STORAGE_PATH.parent.mkdir(parents=True, exist_ok=True)
        with open(STORAGE_PATH, "w") as f:
            json.dump(cache_data, f, indent=2)
            
        success_count = sum(1 for v in cache_data.values() if v["success"])
        print(f"Pre-scrape complete: {success_count}/{len(cache_data)} competitors cached successfully.")
        
    except Exception as e:
        print(f"Error during pre-scrape: {e}")

def load_scraped_cache() -> dict:
    """Reads from scraped_cache.json."""
    try:
        with open(STORAGE_PATH, "r") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return {}

def get_cache_status() -> dict:
    cache = load_scraped_cache()
    if not cache:
        return {"status": "empty"}
    
    success_count = sum(1 for v in cache.values() if v.get("success"))
    return {
        "status": "populated",
        "total": len(cache),
        "successful": success_count,
        "scraped_at": next(iter(cache.values())).get("scraped_at", "unknown") if cache else "unknown"
    }
