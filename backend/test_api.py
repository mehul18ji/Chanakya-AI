import requests

data = {
    "company_name": "Boat Lifestyle",
    "company_url": "boat-lifestyle.com",
    "industry_vertical": "Audio & Wearables",
    "value_proposition": "Affordable premium audio"
}

try:
    response = requests.post("http://127.0.0.1:8000/analyze", json=data)
    print("Status Code:", response.status_code)
    print("Response JSON:", response.json())
except Exception as e:
    print("Error:", e)
