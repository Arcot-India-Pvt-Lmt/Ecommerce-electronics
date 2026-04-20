import { categoryProducts } from "../storeData";

const slugify = (value = "") =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const parseSpecFromTitle = (title = "") => {
  const text = String(title || "");
  const currentRating = text.match(/(\d+(?:\.\d+)?)\s*A\b/i);
  const noOfPoles = text.match(/(\d+)\s*(?:P|Pole)\b/i);
  const breakingCapacity = text.match(/(\d+(?:\.\d+)?)\s*kA\b/i);
  const inputVoltage = text.match(/(\d+(?:\.\d+)?)\s*V\b/i);

  return {
    currentRating: currentRating ? `${currentRating[1]} A` : "",
    noOfPoles: noOfPoles ? `${noOfPoles[1]} Pole` : "",
    breakingCapacity: breakingCapacity ? `${breakingCapacity[1]} kA` : "",
    currentSettingType: /adjustable/i.test(text) ? "Adjustable" : /fixed/i.test(text) ? "Fixed" : "",
    inputVoltage: inputVoltage ? `${inputVoltage[1]} V` : "",
  };
};

export const products = Object.entries(categoryProducts || {}).flatMap(
  ([categoryName, familyItems]) =>
    (familyItems || []).flatMap((family, familyIndex) => {
      const categorySlug = slugify(categoryName);
      const familySlug = slugify(family?.title || `family-${familyIndex}`);

      return (family?.brands || []).flatMap((brand, brandIndex) => {
        const brandSlug = slugify(brand?.name || `brand-${brandIndex}`);
        const relatedProducts = Array.isArray(brand?.relatedProducts)
          ? brand.relatedProducts
          : [];

        if (!relatedProducts.length) {
          const title = family?.title || "Product";

          return [
            {
              id: `prod_${categorySlug}_${familySlug}_${brandSlug}`,
              sku: "",
              productFamilyId: `family_${categorySlug}_${familySlug}`,
              categoryId: `cat_${categorySlug}`,
              subcategoryId: `subcat_${categorySlug}_${familySlug}`,
              brandId: `brand_${brandSlug}`,
              title,
              slug: slugify(title),
              shortDescription: title,
              fullDescription: "",
              price: "",
              oldPrice: "",
              discount: family?.discount || "",
              save: "",
              currency: "INR",
              stock: "in_stock",
              dispatch: "",
              badge: "",
              rating: "",
              ratingCount: "",
              thumbnail: brand?.image || "",
              image: brand?.image || "",
              images: brand?.image ? [brand.image] : [],
              documents: [],
              specifications: { fixed: {}, attributes: {} },
              tags: [categoryName, family?.title, brand?.name].filter(Boolean),
              searchText: [title, categoryName, family?.title, brand?.name].filter(Boolean).join(" ").toLowerCase(),
              legacyFamilyTitle: family?.title || "",
              legacyCategoryName: categoryName,
              legacyBrandName: brand?.name || "",
            },
          ];
        }

        return relatedProducts.map((item, itemIndex) => {
          const title = item?.title || family?.title || "Product";
          const fixedSpecs = {
            ...parseSpecFromTitle(title),
            currentRating: item?.currentRating || item?.currentrating || parseSpecFromTitle(title).currentRating,
            noOfPoles: item?.noOfPoles || item?.noofpoles || parseSpecFromTitle(title).noOfPoles,
            breakingCapacity:
              item?.breakingCapacity || item?.breakingcapacity || parseSpecFromTitle(title).breakingCapacity,
            currentSettingType:
              item?.currentSettingType ||
              item?.currentsettingtype ||
              parseSpecFromTitle(title).currentSettingType,
            motorRating: item?.motorRating || item?.motorrating || "",
            inputVoltage: item?.inputVoltage || item?.inputvoltage || parseSpecFromTitle(title).inputVoltage,
            noOfPhase: item?.noOfPhase || item?.noofphase || "",
            color: item?.color || item?.colour || "",
            mountingType: item?.mountingType || "",
            series: item?.series || "",
            frequency: item?.frequency || "",
            material: item?.material || "",
            protectionType: item?.protectionType || item?.protectiontype || "",
          };
          const sku = item?.sku || item?.referenceNo || item?.referenceNO || item?.code || "";

          return {
            id: `prod_${categorySlug}_${familySlug}_${brandSlug}_${slugify(title)}_${itemIndex}`,
            sku,
            productFamilyId: `family_${categorySlug}_${familySlug}`,
            categoryId: `cat_${categorySlug}`,
            subcategoryId: `subcat_${categorySlug}_${familySlug}`,
            brandId: `brand_${brandSlug}`,
            title,
            slug: slugify(title),
            shortDescription: title,
            fullDescription: item?.description || "",
            price: item?.price || "",
            oldPrice: item?.oldPrice || "",
            discount: item?.discount || family?.discount || "",
            save: item?.save || "",
            currency: "INR",
            stock: item?.stock || "in_stock",
            dispatch: item?.dispatch || "",
            badge: item?.badge || "",
            rating: item?.rating || "",
            ratingCount: item?.ratingCount || "",
            thumbnail: item?.image || brand?.image || "",
            image: item?.image || brand?.image || "",
            images: item?.images || item?.gallery || (item?.image ? [item.image] : []),
            documents: item?.documents || [],
            specifications: {
              fixed: fixedSpecs,
              attributes: item?.specifications?.attributes || {},
            },
            tags: [categoryName, family?.title, brand?.name, title].filter(Boolean),
            searchText: [
              title,
              sku,
              brand?.name,
              categoryName,
              family?.title,
              ...Object.values(fixedSpecs).filter(Boolean),
            ]
              .join(" ")
              .toLowerCase(),
            legacyFamilyTitle: family?.title || "",
            legacyCategoryName: categoryName,
            legacyBrandName: brand?.name || "",
            legacyItem: item,
          };
        });
      });
    })
);
