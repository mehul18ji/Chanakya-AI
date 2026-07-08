import asyncio
from crawl4ai import AsyncWebCrawler

async def main():
    try:
        async with AsyncWebCrawler() as crawler:
            result = await crawler.arun(url='https://example.com')
            print(result.markdown[:100])
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(main())
