#!/usr/bin/env python3
"""
Repeatable catalog regeneration workflow.

Workflow:
1. Drop one or more raw scraper JSON files into scripts/input/, or pass paths.
2. This script repairs/loads the raw files, merges them, and deduplicates records.
3. The existing transformer normalizes the merged records into src/data/catalog/generated/.
4. Validation, merge conflicts, and weak-taxonomy review files are written to scripts/output/.

Deduplication preference:
- strongest identity key: product_url, then Reference No, then SKU, then slug, then title
- keep the record with better SKU/reference data, reliable brand, better taxonomy, more
  useful gallery images, more documents, richer specifications, and price/url coverage
"""

from __future__ import annotations

import argparse
import json
import sys
from collections import Counter
from pathlib import Path
from typing import Any

from transform_scraped_catalog import (
    DEFAULT_OUTPUT_DIR,
    GENERIC_FAMILY_VALUES,
    ROOT,
    clean_text,
    infer_taxonomy,
    is_bad_category,
    load_raw_records,
    lookup,
    normalize_brand,
    normalize_documents,
    normalize_images,
    slugify,
    spec_value,
    transform_records,
    write_outputs,
)


DEFAULT_INPUT_DIR = ROOT / "scripts" / "input"
DEFAULT_WORKFLOW_OUTPUT_DIR = ROOT / "scripts" / "output"

WEAK_CATEGORY_NAMES = {"", "Electrical Products", "Products", "Unknown", "Uncategorized"}
WEAK_SUBCATEGORY_NAMES = {"", "Products", "Other", "Others", "Unknown", "Uncategorized"}
WEAK_FAMILY_NAMES = {"", "Products", "Other Products", "Unknown Products", "General Products"}


def safe_relative(path: Path) -> str:
    try:
        return str(path.relative_to(ROOT))
    except ValueError:
        return str(path)


def write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def discover_input_files(paths: list[Path]) -> list[Path]:
    inputs = paths or [DEFAULT_INPUT_DIR]
    files: list[Path] = []

    for path in inputs:
        resolved = path if path.is_absolute() else ROOT / path
        if resolved.is_dir():
            files.extend(
                child
                for child in sorted(resolved.rglob("*.json"))
                if child.is_file()
            )
        elif resolved.is_file():
            files.append(resolved)
        else:
            raise FileNotFoundError(f"Input path not found: {path}")

    return sorted(dict.fromkeys(files))


def useful_record_specs(record: dict[str, Any]) -> dict[str, Any]:
    raw_specs = lookup(record, "specifications", {})
    return raw_specs if isinstance(raw_specs, dict) else {}


def normalized_identity(value: Any) -> str:
    return clean_text(value).strip().lower()


def record_identity_key(record: dict[str, Any]) -> tuple[str, str]:
    raw_specs = useful_record_specs(record)
    product_url = normalized_identity(lookup(record, "url", ""))
    if product_url:
        return ("url", product_url)

    reference_no = normalized_identity(
        spec_value(raw_specs, "Reference No", "Reference No.", "Reference Number", "Item Code")
    )
    if reference_no:
        return ("reference", reference_no)

    sku = normalized_identity(lookup(record, "sku", ""))
    if sku:
        return ("sku", sku)

    slug = normalized_identity(lookup(record, "slug", ""))
    if slug:
        return ("slug", slug)

    return ("title", slugify(lookup(record, "title", "")))


def taxonomy_quality_score(record: dict[str, Any]) -> tuple[int, list[str]]:
    title = clean_text(lookup(record, "title", ""))
    raw_specs = useful_record_specs(record)
    inferred_category, inferred_subcategory = infer_taxonomy(record, title, raw_specs)
    raw_family = clean_text(lookup(record, "child_category", ""))
    reasons: list[str] = []
    score = 0

    if inferred_category and not is_bad_category(inferred_category, title):
        score += 20
    else:
        reasons.append("weak category")

    if inferred_subcategory and inferred_subcategory not in WEAK_SUBCATEGORY_NAMES:
        score += 14
    else:
        reasons.append("weak subcategory")

    if raw_family and raw_family.lower() not in GENERIC_FAMILY_VALUES:
        score += 10
    else:
        reasons.append("weak family")

    return score, reasons


def raw_record_score(record: dict[str, Any], base_url: str) -> int:
    warnings: list[str] = []
    raw_specs = useful_record_specs(record)
    reference_no = spec_value(raw_specs, "Reference No", "Reference No.", "Reference Number", "Item Code")
    sku = clean_text(lookup(record, "sku", ""))
    top_level_brand = normalize_brand(lookup(record, "brand", ""))
    spec_brand = normalize_brand(spec_value(raw_specs, "Brand", "Manufacturer"))
    images = normalize_images(record, base_url, warnings)
    documents = normalize_documents(record, base_url, warnings)
    taxonomy_score, _ = taxonomy_quality_score(record)
    price = clean_text(lookup(record, "price", ""))
    product_url = clean_text(lookup(record, "url", ""))

    score = taxonomy_score
    score += 45 if reference_no else 0
    score += 35 if sku else 0
    score += 25 if spec_brand else 0
    score += 10 if top_level_brand and (not spec_brand or top_level_brand == spec_brand) else 0
    score += min(len(images), 8) * 3
    score += min(len(documents), 6) * 5
    score += min(len(raw_specs), 50)
    score += 8 if price else 0
    score += 8 if product_url else 0
    return score


def record_summary(record: dict[str, Any], score: int, source: str) -> dict[str, Any]:
    raw_specs = useful_record_specs(record)
    return {
        "score": score,
        "source": source,
        "title": clean_text(lookup(record, "title", "")),
        "sku": clean_text(lookup(record, "sku", "")),
        "referenceNo": spec_value(raw_specs, "Reference No", "Reference No.", "Reference Number", "Item Code"),
        "brand": normalize_brand(spec_value(raw_specs, "Brand", "Manufacturer") or lookup(record, "brand", "")),
        "url": clean_text(lookup(record, "url", "")),
    }


def merge_raw_records(files: list[Path], base_url: str) -> tuple[list[dict[str, Any]], list[dict[str, Any]], dict[str, int]]:
    merged: dict[tuple[str, str], tuple[dict[str, Any], int, str]] = {}
    conflicts: list[dict[str, Any]] = []
    loaded_count = 0

    for file_path in files:
        records = load_raw_records(file_path)
        loaded_count += len(records)
        for row_index, record in enumerate(records, start=1):
            key = record_identity_key(record)
            if not key[1]:
                key = ("row", f"{safe_relative(file_path)}:{row_index}")

            score = raw_record_score(record, base_url)
            source = safe_relative(file_path)
            existing = merged.get(key)
            if not existing:
                merged[key] = (record, score, source)
                continue

            existing_record, existing_score, existing_source = existing
            keep_new = score > existing_score
            kept_record, kept_score, kept_source = (record, score, source) if keep_new else existing
            dropped_record, dropped_score, dropped_source = existing if keep_new else (record, score, source)

            conflicts.append(
                {
                    "keyType": key[0],
                    "key": key[1],
                    "decision": "replaced existing record" if keep_new else "kept existing record",
                    "kept": record_summary(kept_record, kept_score, kept_source),
                    "dropped": record_summary(dropped_record, dropped_score, dropped_source),
                }
            )
            merged[key] = (kept_record, kept_score, kept_source)

    stats = {
        "inputFiles": len(files),
        "rawRecordsLoaded": loaded_count,
        "mergedRecords": len(merged),
        "duplicatesRemoved": loaded_count - len(merged),
        "mergeConflicts": len(conflicts),
    }
    return [record for record, _, _ in merged.values()], conflicts, stats


def duplicate_count(products: list[dict[str, Any]], field: str) -> int:
    values = [product.get(field) for product in products if product.get(field)]
    return sum(count - 1 for count in Counter(values).values() if count > 1)


def weak_taxonomy_report(catalog: dict[str, list[dict[str, Any]]]) -> list[dict[str, Any]]:
    categories = {category["id"]: category for category in catalog["categories"]}
    subcategories = {subcategory["id"]: subcategory for subcategory in catalog["subcategories"]}
    families = {family["id"]: family for family in catalog["productFamilies"]}
    brands = {brand["id"]: brand for brand in catalog["brands"]}
    weak_rows: list[dict[str, Any]] = []

    for product in catalog["products"]:
        category = categories.get(product.get("categoryId"), {})
        subcategory = subcategories.get(product.get("subcategoryId"), {})
        family = families.get(product.get("productFamilyId"), {})
        category_name = category.get("name", "")
        subcategory_name = subcategory.get("name", "")
        family_name = family.get("name", "")
        reasons: list[str] = []

        if category_name in WEAK_CATEGORY_NAMES:
            reasons.append("generic category")
        if subcategory_name in WEAK_SUBCATEGORY_NAMES:
            reasons.append("generic subcategory")
        if family_name in WEAK_FAMILY_NAMES or family_name.endswith(" Products"):
            reasons.append("generic family")
        if not product.get("categoryId") or not product.get("subcategoryId") or not product.get("productFamilyId"):
            reasons.append("unresolved taxonomy id")

        if reasons:
            weak_rows.append(
                {
                    "id": product.get("id"),
                    "sku": product.get("sku"),
                    "title": product.get("title"),
                    "brand": brands.get(product.get("brandId"), {}).get("name", ""),
                    "category": category_name,
                    "subcategory": subcategory_name,
                    "productFamily": family_name,
                    "slug": product.get("slug"),
                    "reasons": reasons,
                }
            )

    return weak_rows


def validation_summary(
    catalog: dict[str, list[dict[str, Any]]],
    merge_stats: dict[str, int],
    weak_rows: list[dict[str, Any]],
) -> dict[str, Any]:
    products = catalog["products"]
    return {
        **merge_stats,
        "totalProducts": len(products),
        "totalCategories": len(catalog["categories"]),
        "totalSubcategories": len(catalog["subcategories"]),
        "totalProductFamilies": len(catalog["productFamilies"]),
        "totalBrands": len(catalog["brands"]),
        "duplicateSkuCount": duplicate_count(products, "sku"),
        "duplicateSlugCount": duplicate_count(products, "slug"),
        "productsMissingImages": sum(1 for product in products if not product.get("images")),
        "productsMissingDocuments": sum(1 for product in products if not product.get("documents")),
        "productsInWeakTaxonomyBuckets": len(weak_rows),
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Merge raw scraper data and regenerate normalized catalog JSON.")
    parser.add_argument("inputs", nargs="*", type=Path, help="Raw JSON files or directories. Defaults to scripts/input/.")
    parser.add_argument("--base-url", default="", help="Optional base URL for relative image/document links.")
    parser.add_argument("--limit", type=int, default=None, help="Optional limit after merge for sample runs.")
    parser.add_argument("--generated-dir", type=Path, default=DEFAULT_OUTPUT_DIR, help="Generated catalog output directory.")
    parser.add_argument(
        "--workflow-output-dir",
        type=Path,
        default=DEFAULT_WORKFLOW_OUTPUT_DIR,
        help="Directory for merged raw data, validation summaries, and review reports.",
    )
    args = parser.parse_args()

    try:
        input_files = discover_input_files(args.inputs)
        if not input_files:
            raise FileNotFoundError(f"No .json input files found in {safe_relative(DEFAULT_INPUT_DIR)}")

        merged_records, conflicts, merge_stats = merge_raw_records(input_files, args.base_url)
        if args.limit:
            merged_records = merged_records[: args.limit]
            merge_stats["mergedRecords"] = len(merged_records)

        args.workflow_output_dir.mkdir(parents=True, exist_ok=True)
        write_json(args.workflow_output_dir / "merged.raw.json", merged_records)
        write_json(args.workflow_output_dir / "raw-merge-conflicts.json", conflicts)

        catalog, warnings = transform_records(merged_records, base_url=args.base_url)
        written_files = write_outputs(catalog, args.generated_dir)

        warnings_file = args.generated_dir / "transform.warnings.log"
        warnings_file.write_text("\n".join(warnings) + ("\n" if warnings else ""), encoding="utf-8")

        weak_rows = weak_taxonomy_report(catalog)
        summary = validation_summary(catalog, merge_stats, weak_rows)
        write_json(args.workflow_output_dir / "catalog.validation-summary.json", summary)
        write_json(args.workflow_output_dir / "weak-taxonomy-review.json", weak_rows)
    except Exception as exc:
        print(f"Catalog generation failed: {exc}", file=sys.stderr)
        return 1

    print("Catalog regeneration complete")
    print(f"Input files: {summary['inputFiles']}")
    print(f"Raw records loaded: {summary['rawRecordsLoaded']}")
    print(f"Duplicates removed: {summary['duplicatesRemoved']}")
    print(
        "Generated: "
        f"{summary['totalProducts']} products, "
        f"{summary['totalCategories']} categories, "
        f"{summary['totalSubcategories']} subcategories, "
        f"{summary['totalProductFamilies']} families, "
        f"{summary['totalBrands']} brands"
    )
    print(
        "Validation: "
        f"{summary['duplicateSkuCount']} duplicate SKUs, "
        f"{summary['duplicateSlugCount']} duplicate slugs, "
        f"{summary['productsMissingImages']} missing images, "
        f"{summary['productsMissingDocuments']} missing documents, "
        f"{summary['productsInWeakTaxonomyBuckets']} weak-taxonomy products"
    )
    print(f"Wrote merged raw data to {safe_relative(args.workflow_output_dir / 'merged.raw.json')}")
    print(f"Wrote validation summary to {safe_relative(args.workflow_output_dir / 'catalog.validation-summary.json')}")
    print(f"Wrote weak-taxonomy review to {safe_relative(args.workflow_output_dir / 'weak-taxonomy-review.json')}")
    print(f"Wrote warnings to {safe_relative(warnings_file)}")
    for path in written_files:
        print(f"Wrote {safe_relative(path)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
