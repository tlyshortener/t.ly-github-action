# T.LY GitHub Action

Create a short T.LY link inside a GitHub Actions workflow. The resulting URL is available as an action output for release notes, deployments, documentation, and anything else that needs a cleaner link.

## Usage

Create a T.LY API token at [t.ly/settings#/api](https://t.ly/settings#/api), then save it as a repository or organization secret named `TLY_API_TOKEN`.

```yaml
jobs:
  shorten:
    runs-on: ubuntu-latest
    steps:
      - name: Create short link
        id: tly
        uses: tlyshortener/t.ly-github-action@v1
        with:
          api-token: ${{ secrets.TLY_API_TOKEN }}
          long-url: https://example.com/releases/v1.2.3
          description: Release v1.2.3

      - name: Use the short URL
        run: echo "${{ steps.tly.outputs.short-url }}"
```

## Inputs

| Input | Required | Description |
| --- | --- | --- |
| `api-token` | Yes | T.LY API token. Always pass this through GitHub Actions secrets. |
| `long-url` | Yes | Absolute destination URL to shorten. |
| `domain` | No | Custom short domain, including `https://`. |
| `short-id` | No | Custom back-half for the short URL. |
| `description` | No | Description saved with the link. |
| `expire-at-datetime` | No | UTC expiration date in `YYYY-MM-DD HH:MM:SS` format. |
| `public-stats` | No | Set to `true` to allow public statistics. Defaults to `false`. |

## Outputs

| Output | Description |
| --- | --- |
| `short-url` | Newly created short URL. |
| `short-id` | Short link back-half. |
| `response` | Complete JSON response from the T.LY API. |

## Development

```bash
npm install
npm test
npm run lint
npm run build
```

The compiled `dist/` directory is committed because GitHub Actions runs JavaScript actions directly from the repository.

## License

MIT
