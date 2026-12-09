"""On-Demand Linux prices from AWS's public Price List bulk files (no AWS account needed)."""
import json, sys, urllib.request
REGIONS = {"us-east-1": "US East (N. Virginia)", "ap-south-1": "Asia Pacific (Mumbai)"}
TYPES = ["m5.large", "m6i.large", "m7i.large", "m7i-flex.large", "m8g.large", "m9g.large", "t3.large", "c7g.large"]
base = "https://pricing.us-east-1.amazonaws.com"
out = {}
for code in REGIONS:
    url = f"{base}/offers/v1.0/aws/AmazonEC2/current/{code}/index.json"
    print("fetching", url, file=sys.stderr)
    data = json.load(urllib.request.urlopen(url, timeout=600))
    skus = {s: p["attributes"] for s, p in data["products"].items()
            if p["attributes"].get("instanceType") in TYPES and p["attributes"].get("operatingSystem") == "Linux"
            and p["attributes"].get("tenancy") == "Shared" and p["attributes"].get("preInstalledSw") == "NA"
            and p["attributes"].get("capacitystatus") == "Used"}
    res = {}
    for sku, a in skus.items():
        for term in data["terms"]["OnDemand"].get(sku, {}).values():
            for dim in term["priceDimensions"].values():
                res[a["instanceType"]] = {"usd_per_hour": float(dim["pricePerUnit"]["USD"]), "vcpu": a.get("vcpu"), "memory": a.get("memory"), "processor": a.get("physicalProcessor")}
    out[code] = {"publication": data.get("publicationDate"), "prices": dict(sorted(res.items()))}
json.dump(out, open("out/prices.json", "w"), indent=1)
print(json.dumps(out, indent=1))
