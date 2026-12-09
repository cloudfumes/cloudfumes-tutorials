# Azure Container Apps: scale to zero, safe releases, GitHub deploys with no stored secrets

Code for the CloudFumes video on Azure Container Apps.

## What's here

| Path | What it is |
|---|---|
| `app/app.py`, `app/Dockerfile` | A small FastAPI app (`/` and `/healthz`) and its container image |
| `../.github/workflows/deploy-hello-api.yml` | Deploys the app on every push to `main`, signing in to Azure with OpenID Connect (no stored password) |
| `../.github/workflows/az01-deploy.yml` | First deploy: registry, managed identity with AcrPull, `az containerapp create` |
| `../.github/workflows/az01-scale.yml` | HTTP scale rule (min 0, max 10, 20 concurrent requests per replica) and a load test |
| `../.github/workflows/az01-traffic.yml` | Multiple-revision mode, a 90/10 traffic split, and a rollback |

## Results from our sandbox run (8 Dec 2026)

- Scaling: 0 to 10 replicas about 25 seconds after load started; back to 0 after the 5-minute cool-down.
- Traffic split: 1,000 requests went 904 to v1 and 96 to v2.
- Rollback: one command, 18.9 seconds; the next 500 requests all went to v1.
- GitHub deploy: push to live in 1 minute 38 seconds.

## Run it yourself

1. Create a resource group and a Container Apps environment.
2. Create a Microsoft Entra app registration with a federated credential for your repository's `main` branch, and give it access to the resource group.
3. Add `AZURE_CLIENT_ID`, `AZURE_TENANT_ID` and `AZURE_SUBSCRIPTION_ID` as repository secrets. These are identifiers, not passwords: Azure only issues a token to workflows from your repository.
4. Change the registry name and resource group in the workflows to yours.

Guide: [Use GitHub Actions to connect to Azure with OpenID Connect](https://learn.microsoft.com/azure/developer/github/connect-from-azure-openid-connect)

Need this set up for your services? [CloudFumes](https://cloudfumes.com)
