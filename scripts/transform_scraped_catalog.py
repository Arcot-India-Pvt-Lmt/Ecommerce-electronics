#!/usr/bin/env python3
"""
Transform raw scraper output into the normalized Eleczo catalog contract.

Raw input contract:
- Accepts a JSON list of product records, or an object containing one of:
  products, items, records, data.
- Expected raw fields include product_name/title/name, slug, brand, sku, price,
  old_price/mrp, category, subcategory, child_category/product_family,
  product_url/url, images, documents, specifications, stock.
- Inconsistent source fields are normalized through alias maps below.

Output contract:
- Writes JSON files that are safe to review and import later:
  categories.generated.json, subcategories.generated.json,
  productFamilies.generated.json, brands.generated.json,
  products.generated.json, catalog.generated.json.
- This script does not modify frontend imports and does not replace live data.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter, OrderedDict, defaultdict
from pathlib import Path
from typing import Any
from urllib.parse import urljoin


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUTPUT_DIR = ROOT / "src" / "data" / "catalog" / "generated"


CATEGORY_ALIASES = {
    "low voltage switchgears": "Switchgear",
    "low voltage switchgear": "Switchgear",
    "switchgears": "Switchgear",
    "switchgear": "Switchgear",
    "control gear and signalling devices": "Control Gear & Signalling Devices",
    "control gear & signalling devices": "Control Gear & Signalling Devices",
    "switches and sockets": "Switches and Sockets",
    "wires and cables": "Wires & Cables",
    "wires & cables": "Wires & Cables",
    "industrial automation": "Industrial Automation",
}

SUBCATEGORY_ALIASES = {
    "moulded case circuit breaker": "MCCB",
    "moulded case circuit breakers": "MCCB",
    "mccb": "MCCB",
    "molded case circuit breaker": "MCCB",
    "miniature circuit breaker": "MCB",
    "miniature circuit breakers": "MCB",
    "mcb": "MCB",
    "air circuit breaker": "ACB",
    "air circuit breakers": "ACB",
    "acb": "ACB",
    "vfd": "VFD AC Motor Drives",
    "variable frequency drive": "VFD AC Motor Drives",
    "variable frequency drives": "VFD AC Motor Drives",
    "plc": "PLC",
    "hmi": "HMI",
    "overload relay": "Overload Relays",
    "thermal overload relay": "Overload Relays",
    "power contactor": "Power Contactors",
    "contactor": "Power Contactors",
    "fuse": "HRC Fuse",
    "hrc": "HRC Fuse",
    "switch": "Switches",
    "bell push switch": "Switches",
    "socket": "Sockets",
    "surge arrester": "Surge Protection Devices",
    "surge protection": "Surge Protection Devices",
    "pilot light": "Indicating Lamps",
    "illumination module": "Indicating Lamps",
    "plug in relay": "Plug In Relays",
    "plug-in relay": "Plug In Relays",
    "timing relay": "Timers",
    "timer": "Timers",
    "soft starter": "Soft Starters",
    "dol starter": "Motor Starters",
    "motor starter": "Motor Starters",
    "fan regulator": "Fan Regulators",
    "light dimmer": "Dimmers",
    "dimmer": "Dimmers",
    "terminal block": "Terminal Blocks",
    "accl": "Changeover Switches",
    "cover plate": "Cover Plates",
    "blank plate": "Cover Plates",
    "mounting box": "Mounting Boxes",
    "mounting metal box": "Mounting Boxes",
    "mounting plastic box": "Mounting Boxes",
    "plexo box": "Enclosures",
    "waterproof box": "Enclosures",
    "pop up box": "Pop Up Boxes",
    "telephone outlet": "Communication Outlets",
    "foot light": "Foot Lights",
    "skirting light": "Foot Lights",
    "door bell": "Doorbells",
    "buzzer": "Doorbells",
    "usb charger": "USB Chargers",
    "dnd panel": "Hospitality Panels",
    "mmr panel": "Hospitality Panels",
    "hotel key tag": "Hospitality Panels",
    "protection cover": "Accessories",
    "current measuring module": "Accessories",
    "memory module": "Accessories",
    "function module": "Accessories",
}

BRAND_ALIASES = {
    "siemens": "Siemens",
    "siemens ltd": "Siemens",
    "schneider": "Schneider Electric",
    "schneider electric": "Schneider Electric",
    "l&t": "Lauritz Knudsen",
    "l and t": "Lauritz Knudsen",
    "lk": "Lauritz Knudsen",
    "lauritz knudsen": "Lauritz Knudsen",
    "lapp": "LAPP",
    "lapp kabel": "LAPP",
    "gm": "GM Modular",
    "gm modular": "GM Modular",
    "lauritz knudsen (l&t)": "Lauritz Knudsen",
    "lauritz knudsen (landt)": "Lauritz Knudsen",
    "lauritz knudsen formerly l&t switchgear": "Lauritz Knudsen",
    "hpl": "HPL",
    "c&s electric": "C&S Electric",
    "cands electric": "C&S Electric",
}

STOCK_ALIASES = {
    "in stock": "in_stock",
    "instock": "in_stock",
    "available": "in_stock",
    "limited": "limited_stock",
    "limited stock": "limited_stock",
    "out of stock": "out_of_stock",
    "sold out": "out_of_stock",
    "on request": "on_request",
    "price on request": "on_request",
}

RAW_FIELD_ALIASES = {
    "title": ["product_name", "productName", "name", "title"],
    "slug": ["slug", "product_slug", "productSlug"],
    "brand": ["brand", "brand_name", "brandName", "manufacturer"],
    "sku": ["sku", "SKU", "item_code", "itemCode", "product_code", "model", "reference_no"],
    "price": ["price", "selling_price", "sale_price", "special_price", "final_price"],
    "old_price": ["old_price", "oldPrice", "mrp", "list_price", "regular_price"],
    "category": ["category", "category_name", "categoryName"],
    "subcategory": ["subcategory", "sub_category", "subcategory_name", "subCategory"],
    "child_category": [
        "child_category",
        "childCategory",
        "product_family",
        "productFamily",
        "family",
        "series_category",
    ],
    "url": ["product_url", "productUrl", "url", "link"],
    "images": ["images", "image_urls", "imageUrls", "gallery"],
    "thumbnail": ["thumbnail", "image", "main_image", "mainImage"],
    "documents": ["documents", "document_urls", "documentUrls", "datasheets", "pdfs"],
    "specifications": ["specifications", "specs", "attributes", "technical_specs"],
    "stock": ["stock", "availability", "stock_status", "availability_status"],
    "description": ["description", "full_description", "fullDescription"],
    "short_description": ["short_description", "shortDescription", "summary"],
}

SPEC_ALIASES = {
    "currentRating": [
        "current rating",
        "ampere/current rating",
        "ampere rating",
        "rated current",
        "current",
        "rating current",
    ],
    "noOfPoles": ["no. of poles", "no of poles", "number of poles", "poles", "pole"],
    "breakingCapacity": [
        "breaking capacity",
        "breaking capacity icu",
        "icu",
        "short circuit breaking capacity",
    ],
    "currentSettingType": [
        "current setting type",
        "protection type",
        "trip type",
        "tripping type",
        "release type",
    ],
    "motorRating": ["motor rating", "motor output", "power rating", "kw", "hp"],
    "inputVoltage": ["input voltage", "rated voltage", "supply voltage", "voltage"],
    "noOfPhase": ["no. of phase", "no of phase", "phase", "phases", "number of phases"],
    "color": ["color", "colour"],
    "mountingType": ["mounting type", "mounting", "mount"],
    "series": ["series", "range", "product series"],
    "model": ["model"],
    "frequency": ["frequency", "rated frequency"],
    "material": ["material", "body material", "housing material"],
    "protectionType": ["protection type", "ip rating", "protection class", "degree of protection"],
}

GENERIC_FAMILY_VALUES = {
    "",
    "products",
    "all products",
    "download price list",
    "see more",
    "others",
    "other",
}


def slugify(value: Any) -> str:
    text = str(value or "").strip().lower()
    text = text.replace("&", "and").replace("'", "")
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")


def clean_text(value: Any) -> str:
    if value is None:
        return ""
    text = re.sub(r"\s+", " ", str(value).replace("\u00a0", " ")).strip()
    return text


def lookup(record: dict[str, Any], canonical_key: str, default: Any = "") -> Any:
    for raw_key in RAW_FIELD_ALIASES[canonical_key]:
        if raw_key in record and record[raw_key] not in (None, ""):
            return record[raw_key]
    return default


def canonicalize(value: Any, aliases: dict[str, str], title_case_fallback: bool = True) -> str:
    text = clean_text(value)
    if not text:
        return ""
    key = re.sub(r"\s+", " ", text.lower().replace("&", "and")).strip()
    if key in aliases:
        return aliases[key]
    return text.title() if title_case_fallback and text.isupper() else text


def normalize_category(value: Any) -> str:
    return canonicalize(value, CATEGORY_ALIASES)


def normalize_subcategory(value: Any) -> str:
    return canonicalize(value, SUBCATEGORY_ALIASES)


def normalize_brand(value: Any) -> str:
    return canonicalize(value, BRAND_ALIASES)


def normalize_price(value: Any) -> float | None:
    if value in (None, ""):
        return None
    text = str(value).strip().lower()
    if "request" in text:
        return None
    match = re.findall(r"\d+(?:\.\d+)?", text.replace(",", ""))
    if not match:
        return None
    try:
        return float(match[0])
    except ValueError:
        return None


def normalize_stock(value: Any) -> str:
    text = clean_text(value).lower()
    if not text:
        return "on_request"
    return STOCK_ALIASES.get(text, "in_stock" if "stock" in text and "out" not in text else "on_request")


def normalize_sku(value: Any, title: str, seen_skus: Counter[str], warnings: list[str]) -> str:
    sku = clean_text(value).upper()
    if not sku:
        sku = f"AUTO-{slugify(title).upper()[:48]}"
        warnings.append(f"Missing SKU repaired with generated value: {sku}")

    sku = re.sub(r"\s+", "-", sku)
    if seen_skus[sku]:
        repaired = f"{sku}-{seen_skus[sku] + 1}"
        warnings.append(f"Duplicate SKU repaired: {sku} -> {repaired}")
        sku = repaired
    seen_skus[sku] += 1
    return sku


def spec_value(raw_specs: Any, *keys: str) -> str:
    if not isinstance(raw_specs, dict):
        return ""

    specs_by_key = {
        normalize_spec_key(key): value
        for key, value in raw_specs.items()
        if value not in (None, "")
    }
    for key in keys:
        value = specs_by_key.get(normalize_spec_key(key))
        if value not in (None, ""):
            return clean_text(value)
    return ""


def infer_taxonomy(record: dict[str, Any], title: str, raw_specs: Any) -> tuple[str, str]:
    text = " ".join(
        [
            title,
            clean_text(lookup(record, "subcategory", "")),
            clean_text(lookup(record, "child_category", "")),
            spec_value(raw_specs, "Model"),
            spec_value(raw_specs, "Manufacturer Product Name"),
            " ".join(str(value) for value in raw_specs.values()) if isinstance(raw_specs, dict) else "",
        ]
    ).lower()

    rules = [
        (["mccb", "moulded case circuit breaker", "molded case circuit breaker"], "Switchgear", "MCCB"),
        (["mcb", "miniature circuit breaker"], "Switchgear", "MCB"),
        (["acb", "air circuit breaker"], "Switchgear", "ACB"),
        (["rccb"], "Switchgear", "RCCB"),
        (["rcbo"], "Switchgear", "RCBO"),
        (["mpcb"], "Switchgear", "MPCB"),
        (["surge arrester", "surge protection", "iprd", "prd1"], "Switchgear", "Surge Protection Devices"),
        (["accl"], "Switchgear", "Changeover Switches"),
        (["fuse", "hrc"], "Switchgear", "HRC Fuse"),
        (["overload relay", "thermal overload"], "Control Gear & Signalling Devices", "Overload Relays"),
        (["power contactor", "contactor"], "Control Gear & Signalling Devices", "Power Contactors"),
        (["push button"], "Control Gear & Signalling Devices", "Push Buttons"),
        (["selector switch"], "Control Gear & Signalling Devices", "Selector Switches"),
        (["indicating lamp", "pilot light", "illumination module"], "Control Gear & Signalling Devices", "Indicating Lamps"),
        (["plug in relay", "plug-in relay", "timing relay", "timer"], "Control Gear & Signalling Devices", "Relays & Timers"),
        (["soft starter"], "Control Gear & Signalling Devices", "Soft Starters"),
        (["dol starter", "motor starter"], "Control Gear & Signalling Devices", "Motor Starters"),
        (["terminal block"], "Control Gear & Signalling Devices", "Terminal Blocks"),
        (["vfd", "variable frequency"], "Industrial Automation", "VFD AC Motor Drives"),
        (["plc"], "Industrial Automation", "PLC"),
        (["hmi"], "Industrial Automation", "HMI"),
        (["fan regulator"], "Switches and Sockets", "Fan Regulators"),
        (["light dimmer", "dimmer"], "Switches and Sockets", "Dimmers"),
        (["cover plate", "blank plate"], "Switches and Sockets", "Cover Plates"),
        (["mounting box", "mounting metal box", "mounting plastic box", "plexo box", "waterproof box"], "Switches and Sockets", "Mounting Boxes"),
        (["pop up box"], "Switches and Sockets", "Pop Up Boxes"),
        (["telephone outlet", "rj 11", "rj11", "cat.5e", "cat5e", "modular jack"], "Switches and Sockets", "Communication Outlets"),
        (["foot light", "skirting light"], "Switches and Sockets", "Foot Lights"),
        (["door bell", "buzzer"], "Switches and Sockets", "Doorbells"),
        (["usb charger"], "Switches and Sockets", "USB Chargers"),
        (["dnd panel", "mmr panel", "hotel key tag"], "Switches and Sockets", "Hospitality Panels"),
        (["label set", "protection cover", "function module", "current measuring module", "memory module"], "Control Gear & Signalling Devices", "Accessories"),
        (["bell push switch", "switch"], "Switches and Sockets", "Switches"),
        (["socket"], "Switches and Sockets", "Sockets"),
        (["wire"], "Wires & Cables", "House Wires"),
        (["cable"], "Wires & Cables", "Industrial Cables"),
    ]

    for keywords, category, subcategory in rules:
        if any(keyword in text for keyword in keywords):
            return category, subcategory

    return "Electrical Products", "Products"


def is_bad_category(value: str, title: str) -> bool:
    if not value:
        return True
    return slugify(value) == slugify(title) or len(value) > 80


def infer_family_from_text(brand: str, subcategory: str, title: str, specs: dict[str, dict[str, str]]) -> str:
    text = title.lower()
    series = specs.get("fixed", {}).get("series", "")
    if series:
        return f"{brand} {series} {subcategory}".strip()
    if "sinova" in text and "mccb" in text:
        return f"{brand} Sinova MCCB".strip()
    if "easy tesys" in text:
        return f"{brand} Easy TeSys {subcategory}".strip()
    if "tesys" in text:
        return f"{brand} TeSys {subcategory}".strip()
    if "cube series" in text:
        return f"{brand} Cube Series {subcategory}".strip()
    if "acti 9" in text:
        return f"{brand} Acti 9 {subcategory}".strip()
    if "harmony" in text:
        return f"{brand} Harmony {subcategory}".strip()
    if "sirius" in text:
        return f"{brand} Sirius {subcategory}".strip()
    if "britzy" in text:
        return f"{brand} Britzy {subcategory}".strip()
    if "roma" in text:
        return f"{brand} Roma {subcategory}".strip()
    if "mylinc" in text:
        return f"{brand} Mylinc {subcategory}".strip()
    if "allzy" in text:
        return f"{brand} Allzy {subcategory}".strip()
    if "arteor" in text:
        return f"{brand} Arteor {subcategory}".strip()
    if "myrius" in text:
        return f"{brand} Myrius {subcategory}".strip()
    if "livia" in text:
        return f"{brand} Livia {subcategory}".strip()
    if "opale" in text:
        return f"{brand} Opale {subcategory}".strip()
    if "zencelo" in text:
        return f"{brand} ZENcelo {subcategory}".strip()
    if "insysta" in text:
        return f"{brand} Insysta {subcategory}".strip()
    if "ekinoxe" in text:
        return f"{brand} Ekinoxe {subcategory}".strip()
    if "g-magic" in text:
        return f"{brand} G-Magic {subcategory}".strip()
    if "woods" in text:
        return f"{brand} Woods {subcategory}".strip()
    if "vision" in text:
        return f"{brand} Vision {subcategory}".strip()
    if "trivo" in text:
        return f"{brand} Trivo {subcategory}".strip()
    if "lyncus" in text:
        return f"{brand} Lyncus {subcategory}".strip()
    if "fiana" in text:
        return f"{brand} Fiana {subcategory}".strip()
    if "myrah" in text:
        return f"{brand} Myrah {subcategory}".strip()
    if "fourfive" in text:
        return f"{brand} FourFive {subcategory}".strip()
    return f"{brand} {subcategory}".strip()


def normalize_url(value: Any, base_url: str = "") -> str:
    text = clean_text(value)
    if not text:
        return ""
    text = text.replace("&amp;", "&")
    if base_url and text.startswith("/"):
        return urljoin(base_url, text)
    return text


def normalize_images(record: dict[str, Any], base_url: str, warnings: list[str]) -> list[str]:
    raw_images = lookup(record, "images", [])
    thumbnail = lookup(record, "thumbnail", "")
    images: list[Any]

    if isinstance(raw_images, str):
        images = [raw_images]
    elif isinstance(raw_images, list):
        images = raw_images
    else:
        images = []
        if raw_images:
            warnings.append("Invalid images value repaired to empty list")

    if thumbnail:
        images.insert(0, thumbnail)

    normalized = []
    seen = set()
    for item in images:
        url = normalize_url(item.get("url") if isinstance(item, dict) else item, base_url)
        lowered_url = url.lower()
        if any(
            token in lowered_url
            for token in (
                "image-type=thumbnail",
                "image-type=small_image",
                "recommendation",
                "hqdefault",
                "key-features",
                "accessories",
                "product-details",
                "details-01",
            )
        ):
            continue
        if url and url not in seen:
            normalized.append(url)
            seen.add(url)
    return normalized


def normalize_documents(record: dict[str, Any], base_url: str, warnings: list[str]) -> list[dict[str, str]]:
    raw_documents = lookup(record, "documents", [])
    if isinstance(raw_documents, str):
        raw_documents = [raw_documents]
    if not isinstance(raw_documents, list):
        if raw_documents:
            warnings.append("Invalid documents value repaired to empty list")
        return []

    documents = []
    for index, item in enumerate(raw_documents):
        if isinstance(item, str):
            url = normalize_url(item, base_url)
            label = f"Document {index + 1}"
            doc_type = "pdf" if url.lower().endswith(".pdf") else "document"
        elif isinstance(item, dict):
            url = normalize_url(item.get("url") or item.get("href") or item.get("link"), base_url)
            label = clean_text(item.get("label") or item.get("name") or f"Document {index + 1}")
            doc_type = clean_text(item.get("type") or ("pdf" if url.lower().endswith(".pdf") else "document"))
        else:
            warnings.append("Malformed document entry skipped")
            continue

        if url:
            documents.append({"label": label, "type": doc_type, "url": url})
    return documents


def normalize_spec_key(key: Any) -> str:
    text = clean_text(key).lower()
    text = text.replace("_", " ").replace("-", " ")
    return re.sub(r"\s+", " ", text).strip()


def flatten_raw_specs(raw_specs: Any, warnings: list[str]) -> OrderedDict[str, str]:
    flattened: OrderedDict[str, str] = OrderedDict()
    if not raw_specs:
        return flattened

    if isinstance(raw_specs, dict):
        items = raw_specs.items()
    elif isinstance(raw_specs, list):
        items = []
        for item in raw_specs:
            if isinstance(item, dict):
                key = item.get("label") or item.get("name") or item.get("key")
                value = item.get("value")
                if key and value not in (None, ""):
                    items.append((key, value))
            else:
                warnings.append("Malformed specification entry skipped")
    else:
        warnings.append("Malformed specifications repaired to empty object")
        return flattened

    for key, value in items:
        if value in (None, ""):
            continue
        normalized_key = normalize_spec_key(key)
        if normalized_key:
            flattened[normalized_key] = clean_text(value)
    return flattened


def transform_specifications(raw_specs: Any, title: str, warnings: list[str]) -> dict[str, dict[str, str]]:
    flat_specs = flatten_raw_specs(raw_specs, warnings)
    fixed: dict[str, str] = {}
    used_keys = set()

    alias_lookup = {
        alias: fixed_key
        for fixed_key, aliases in SPEC_ALIASES.items()
        for alias in aliases
    }

    for raw_key, value in flat_specs.items():
        fixed_key = alias_lookup.get(raw_key)
        if fixed_key and fixed_key not in fixed:
            fixed[fixed_key] = value
            used_keys.add(raw_key)

    if "currentRating" not in fixed:
        match = re.search(r"(?<![a-z0-9])(\d+(?:\.\d+)?)\s+A\b", title, re.I)
        if match:
            fixed["currentRating"] = f"{match.group(1)} A"
            warnings.append("currentRating inferred from title fallback")
    if "noOfPoles" not in fixed:
        match = re.search(r"(\d+)\s*(?:P|Pole)\b", title, re.I)
        if match:
            fixed["noOfPoles"] = f"{match.group(1)} Pole"
            warnings.append("noOfPoles inferred from title fallback")
    if "breakingCapacity" not in fixed:
        match = re.search(r"(?<![a-z0-9])(\d+(?:\.\d+)?)\s+kA\b", title, re.I)
        if match:
            fixed["breakingCapacity"] = f"{match.group(1)} kA"
            warnings.append("breakingCapacity inferred from title fallback")

    attributes = {
        key: value
        for key, value in flat_specs.items()
        if key not in used_keys
    }

    return {"fixed": fixed, "attributes": attributes}


def resolve_family_name(record: dict[str, Any], brand: str, subcategory: str, specs: dict[str, dict[str, str]]) -> str:
    raw_family = clean_text(lookup(record, "child_category", ""))
    family_slug = slugify(raw_family)

    if raw_family and family_slug not in GENERIC_FAMILY_VALUES:
        if slugify(brand) and slugify(brand) not in family_slug:
            return f"{brand} {raw_family}"
        return raw_family

    series = specs.get("fixed", {}).get("series", "")
    if series:
        return f"{brand} {series} {subcategory}".strip()

    return infer_family_from_text(brand, subcategory, clean_text(lookup(record, "title", "")), specs)


def unique_slug(base_slug: str, seen: Counter[str]) -> str:
    slug = base_slug or "item"
    if not seen[slug]:
        seen[slug] += 1
        return slug
    next_slug = f"{slug}-{seen[slug] + 1}"
    seen[slug] += 1
    return next_slug


def build_search_text(*parts: Any) -> str:
    values = []
    for part in parts:
        if isinstance(part, dict):
            values.extend(str(value) for value in part.values() if value)
        elif isinstance(part, list):
            values.extend(str(value) for value in part if value)
        elif part:
            values.append(str(part))
    return " ".join(values).lower()


def extract_records_from_payload(payload: Any) -> list[dict[str, Any]]:
    if isinstance(payload, list):
        records = payload
    elif isinstance(payload, dict):
        records = None
        for key in ("products", "items", "records", "data"):
            if isinstance(payload.get(key), list):
                records = payload[key]
                break
        if records is None:
            records = [payload]
    else:
        records = []

    return [record for record in records if isinstance(record, dict)]


def load_raw_records(input_path: Path) -> list[dict[str, Any]]:
    text = input_path.read_text(encoding="utf-8-sig")
    decoder = json.JSONDecoder()
    index = 0
    records: list[dict[str, Any]] = []

    try:
        while index < len(text):
            while index < len(text) and text[index].isspace():
                index += 1
            if index >= len(text):
                break

            payload, next_index = decoder.raw_decode(text, index)
            records.extend(extract_records_from_payload(payload))
            index = next_index
    except json.JSONDecodeError:
        # Some scraper runs concatenate/restart arrays incorrectly. Fall back to
        # object-level extraction so the raw file can remain untouched.
        records = []
        for match in re.finditer(r'\{\s*"record_type"\s*:', text):
            try:
                payload, _ = decoder.raw_decode(text, match.start())
            except json.JSONDecodeError:
                continue
            if isinstance(payload, dict):
                records.append(payload)

    if not records:
        raise ValueError("Input did not contain any product records")

    return records


def transform_records(records: list[dict[str, Any]], base_url: str = "", limit: int | None = None) -> tuple[dict[str, list[dict[str, Any]]], list[str]]:
    if limit:
        records = records[:limit]

    warnings: list[str] = []
    categories: OrderedDict[str, dict[str, Any]] = OrderedDict()
    subcategories: OrderedDict[str, dict[str, Any]] = OrderedDict()
    families: OrderedDict[str, dict[str, Any]] = OrderedDict()
    brands: OrderedDict[str, dict[str, Any]] = OrderedDict()
    products: list[dict[str, Any]] = []

    seen_product_slugs: Counter[str] = Counter()
    seen_skus: Counter[str] = Counter()

    for index, record in enumerate(records, start=1):
        record_warnings: list[str] = []
        title = clean_text(lookup(record, "title", ""))
        if not title:
            warnings.append(f"Record {index}: missing title, skipped")
            continue

        raw_specs = lookup(record, "specifications", {})
        spec_brand = spec_value(raw_specs, "Brand")
        raw_brand = lookup(record, "brand", "")
        brand_name = normalize_brand(spec_brand or raw_brand)
        if spec_brand and raw_brand and normalize_brand(spec_brand) != normalize_brand(raw_brand):
            record_warnings.append(
                f"Brand mismatch repaired with specifications.Brand: {raw_brand} -> {brand_name}"
            )

        raw_category = clean_text(lookup(record, "category", ""))
        raw_subcategory = clean_text(lookup(record, "subcategory", ""))
        inferred_category, inferred_subcategory = infer_taxonomy(record, title, raw_specs)
        category_name = normalize_category(raw_category)
        subcategory_name = normalize_subcategory(raw_subcategory)

        if is_bad_category(category_name, title):
            category_name = inferred_category
            record_warnings.append(f"Category repaired as {category_name}")

        if not subcategory_name:
            child_subcategory = normalize_subcategory(lookup(record, "child_category", ""))
            subcategory_name = child_subcategory if child_subcategory and not is_bad_category(child_subcategory, title) else inferred_subcategory
            record_warnings.append(f"Missing subcategory repaired as {subcategory_name}")

        if not brand_name:
            warnings.append(f"Record {index} ({title}): missing brand, skipped")
            continue
        if not category_name:
            warnings.append(f"Record {index} ({title}): missing category, skipped")
            continue

        specs = transform_specifications(raw_specs, title, record_warnings)

        category_slug = slugify(category_name)
        subcategory_slug = slugify(subcategory_name)
        brand_slug = slugify(brand_name)
        family_name = resolve_family_name(record, brand_name, subcategory_name, specs)
        family_slug = slugify(family_name)

        category_id = f"cat_{category_slug}"
        subcategory_id = f"subcat_{category_slug}_{subcategory_slug}"
        family_id = f"family_{category_slug}_{subcategory_slug}_{family_slug}"
        brand_id = f"brand_{brand_slug}"

        categories.setdefault(category_id, {
            "id": category_id,
            "name": category_name,
            "slug": category_slug,
            "description": f"{category_name} catalog category",
            "image": "",
            "icon": "",
            "sortOrder": len(categories) * 10 + 10,
        })

        subcategories.setdefault(subcategory_id, {
            "id": subcategory_id,
            "categoryId": category_id,
            "name": subcategory_name,
            "slug": subcategory_slug,
            "description": f"{subcategory_name} products",
            "image": "",
            "sortOrder": len(subcategories) * 10 + 10,
        })

        brands.setdefault(brand_id, {
            "id": brand_id,
            "name": brand_name,
            "slug": brand_slug,
            "logo": "",
            "banner": "",
            "description": f"{brand_name} products",
            "categoryIds": [],
        })
        if category_id not in brands[brand_id]["categoryIds"]:
            brands[brand_id]["categoryIds"].append(category_id)

        families.setdefault(family_id, {
            "id": family_id,
            "categoryId": category_id,
            "subcategoryId": subcategory_id,
            "name": family_name,
            "slug": family_slug,
            "description": f"{family_name} product family",
            "image": "",
            "brandIds": [],
            "featured": False,
            "tags": [category_name.lower(), subcategory_name.lower(), brand_name.lower()],
        })
        if brand_id not in families[family_id]["brandIds"]:
            families[family_id]["brandIds"].append(brand_id)

        images = normalize_images(record, base_url, record_warnings)
        documents = normalize_documents(record, base_url, record_warnings)
        sku_source = lookup(record, "sku", "") or spec_value(raw_specs, "Reference No", "Reference No.", "Model")
        sku = normalize_sku(sku_source, title, seen_skus, record_warnings)
        raw_slug = lookup(record, "slug", "") or title
        base_product_slug = slugify(raw_slug)
        product_slug = unique_slug(base_product_slug, seen_product_slugs)
        if product_slug != base_product_slug:
            record_warnings.append(f"Duplicate slug repaired: {base_product_slug} -> {product_slug}")
        price = normalize_price(lookup(record, "price", ""))
        old_price = normalize_price(lookup(record, "old_price", ""))
        product_url = normalize_url(lookup(record, "url", ""), base_url)

        if not isinstance(images, list):
            record_warnings.append("Invalid image arrays repaired")
            images = []

        product = {
            "id": f"prod_{product_slug}",
            "sku": sku,
            "productFamilyId": family_id,
            "categoryId": category_id,
            "subcategoryId": subcategory_id,
            "brandId": brand_id,
            "title": title,
            "slug": product_slug,
            "shortDescription": clean_text(lookup(record, "short_description", "")) or title,
            "fullDescription": clean_text(lookup(record, "description", "")),
            "price": price,
            "oldPrice": old_price,
            "discount": "",
            "save": "",
            "currency": "INR",
            "stock": normalize_stock(lookup(record, "stock", "")),
            "dispatch": "",
            "badge": "",
            "rating": None,
            "ratingCount": None,
            "thumbnail": images[0] if images else "",
            "images": images,
            "documents": documents,
            "specifications": specs,
            "tags": [category_name, subcategory_name, family_name, brand_name],
            "searchText": build_search_text(
                title,
                sku,
                brand_name,
                category_name,
                subcategory_name,
                family_name,
                specs.get("fixed", {}),
            ),
            "source": {
                "productUrl": product_url,
            },
        }

        products.append(product)
        for message in record_warnings:
            warnings.append(f"Record {index} ({title}): {message}")

    catalog = {
        "categories": list(categories.values()),
        "subcategories": list(subcategories.values()),
        "productFamilies": list(families.values()),
        "brands": list(brands.values()),
        "products": products,
    }
    return catalog, warnings


def write_outputs(catalog: dict[str, list[dict[str, Any]]], output_dir: Path) -> list[Path]:
    output_dir.mkdir(parents=True, exist_ok=True)
    files = {
        "categories.generated.json": catalog["categories"],
        "subcategories.generated.json": catalog["subcategories"],
        "productFamilies.generated.json": catalog["productFamilies"],
        "brands.generated.json": catalog["brands"],
        "products.generated.json": catalog["products"],
        "catalog.generated.json": catalog,
    }

    written = []
    for filename, payload in files.items():
        path = output_dir / filename
        path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        written.append(path)
    return written


def main() -> int:
    parser = argparse.ArgumentParser(description="Transform raw scraped products into normalized catalog JSON.")
    parser.add_argument("input", type=Path, help="Path to raw scraper JSON")
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT_DIR, help="Directory for generated JSON files")
    parser.add_argument("--base-url", default="", help="Optional base URL for relative image/document links")
    parser.add_argument("--limit", type=int, default=None, help="Optional record limit for sample runs")
    parser.add_argument("--warnings-file", type=Path, default=None, help="Optional file to write warnings")
    args = parser.parse_args()

    try:
        records = load_raw_records(args.input)
        catalog, warnings = transform_records(records, base_url=args.base_url, limit=args.limit)
        written = write_outputs(catalog, args.output_dir)
    except Exception as exc:
        print(f"Transformer failed: {exc}", file=sys.stderr)
        return 1

    for path in written:
        print(f"Wrote {path.relative_to(ROOT)}")

    print(
        "Summary: "
        f"{len(catalog['categories'])} categories, "
        f"{len(catalog['subcategories'])} subcategories, "
        f"{len(catalog['productFamilies'])} families, "
        f"{len(catalog['brands'])} brands, "
        f"{len(catalog['products'])} products"
    )

    if warnings:
        print(f"Warnings: {len(warnings)}")
        for warning in warnings[:20]:
            print(f"- {warning}")
        if len(warnings) > 20:
            print(f"- ... {len(warnings) - 20} more warnings")

        warnings_file = args.warnings_file or args.output_dir / "transform.warnings.log"
        warnings_file.write_text("\n".join(warnings) + "\n", encoding="utf-8")
        print(f"Wrote warnings to {warnings_file.relative_to(ROOT)}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
