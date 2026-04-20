# Catalog Regeneration Workflow

Use this workflow when the team sends new scraper output.

1. Drop raw JSON files into `scripts/input/`, or pass file paths directly.
2. Run `npm run catalog:generate`.
3. Review `scripts/output/catalog.validation-summary.json`.
4. Review `scripts/output/weak-taxonomy-review.json`.
5. Review `scripts/output/raw-merge-conflicts.json` when duplicates were removed.

To generate from a specific file:

```powershell
npm run catalog:generate -- e:\data\data.json
```

The command writes normalized frontend-ready catalog files to `src/data/catalog/generated/`.

## Merge Rules

Raw records are deduplicated by the strongest available identity:

1. `product_url`
2. `specifications["Reference No"]`
3. top-level `sku`
4. top-level `slug`
5. normalized title fallback

When duplicate records disagree, the workflow keeps the record with the stronger quality score:

- usable SKU or reference number
- reliable brand, preferring specification brand when present
- stronger inferred category, subcategory, and product family
- more useful product gallery images
- more valid documents/datasheets
- richer specifications
- usable price and product URL

## Review Outputs

- `scripts/output/merged.raw.json`: merged raw input passed into the transformer
- `scripts/output/raw-merge-conflicts.json`: duplicate decisions and kept/dropped records
- `scripts/output/catalog.validation-summary.json`: product/entity counts and data-quality totals
- `scripts/output/weak-taxonomy-review.json`: products still in generic taxonomy buckets
- `src/data/catalog/generated/transform.warnings.log`: transformer repair/validation warnings
