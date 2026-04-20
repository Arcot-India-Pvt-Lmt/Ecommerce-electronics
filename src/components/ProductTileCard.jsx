import { normalizePromoText } from "./productCardUtils";

export default function ProductTileCard({
  title = "Product",
  image = "",
  imageAlt = "",
  price = "",
  oldPrice = "",
  savingsText = "",
  eyebrow = "",
  meta = "",
  logo = "",
  primaryBadge = "",
  secondaryBadge = "",
  onClick,
  className = "",
  imageWrapClassName = "h-[124px] sm:h-[148px] xl:h-[132px]",
  titleClassName = "",
  metaClassName = "",
  contentClassName = "",
  footer,
  footerStopsClick = false,
}) {
  const normalizedPrimaryBadge = normalizePromoText(primaryBadge);
  const normalizedSecondaryBadge = normalizePromoText(secondaryBadge);
  const safeTitle = String(title || "Product").trim() || "Product";
  const displayPrice = String(price || "").trim() || "Price on request";
  const usesDivButtonPattern = Boolean(onClick && footerStopsClick);
  const WrapperTag = onClick && !usesDivButtonPattern ? "button" : "div";

  return (
    <WrapperTag
      type={onClick && !usesDivButtonPattern ? "button" : undefined}
      onClick={onClick}
      onKeyDown={
        usesDivButtonPattern
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onClick?.(event);
              }
            }
          : undefined
      }
      role={usesDivButtonPattern ? "button" : undefined}
      tabIndex={usesDivButtonPattern ? 0 : undefined}
      className={`group flex h-full w-full flex-col overflow-hidden rounded-[18px] border border-[#dbe3ea] bg-white p-2.5 text-left shadow-[0_8px_20px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-[2px] hover:border-[#c5d0db] hover:shadow-[0_14px_28px_rgba(15,23,42,0.1)] sm:p-4 ${className}`}
    >
      <div className={`relative flex items-center justify-center overflow-hidden rounded-[14px] bg-[#f7f7f5] px-3 py-3 ${imageWrapClassName}`}>
        {normalizedPrimaryBadge ? (
          <div className="absolute left-2 top-2 z-10 max-w-[calc(100%-4rem)] truncate rounded-full bg-[#111111] px-2 py-1 text-[9px] font-semibold leading-none text-white shadow-sm sm:left-2.5 sm:top-2.5 sm:max-w-[calc(100%-5rem)] sm:px-2.5 sm:text-[10px]">
            {normalizedPrimaryBadge}
          </div>
        ) : null}

        {normalizedSecondaryBadge ? (
          <div className="absolute right-2 top-2 z-10 max-w-[calc(100%-4rem)] truncate rounded-full bg-[#0f766e] px-2 py-1 text-[9px] font-semibold leading-none text-white shadow-sm sm:right-2.5 sm:top-2.5 sm:max-w-[calc(100%-5rem)] sm:px-2.5 sm:text-[10px]">
            {normalizedSecondaryBadge}
          </div>
        ) : null}

        {image ? (
          <img
            src={image}
            alt={imageAlt || safeTitle}
            className="max-h-full w-auto object-contain transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-[12px] border border-dashed border-slate-300 bg-white px-3 text-center text-[12px] font-semibold text-slate-400">
            No Image
          </div>
        )}
      </div>

      <div className={`mt-2.5 flex flex-1 flex-col sm:mt-3 ${contentClassName}`}>
        {eyebrow ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6b7280]">
            {eyebrow}
          </p>
        ) : null}

        <h3 className={`line-clamp-2 min-h-[34px] text-[12px] font-semibold leading-[1.35] text-[#111827] sm:min-h-[40px] sm:text-[14px] ${titleClassName}`}>
          {safeTitle}
        </h3>

        {meta ? (
          <p
            className={`mt-1.5 line-clamp-2 text-[11px] leading-[1.45] text-[#64748b] sm:text-[12px] ${metaClassName}`}
          >
            {meta}
          </p>
        ) : null}

        {logo ? (
          <div className="mt-2 flex items-center">
            <img src={logo} alt="" className="h-[16px] w-auto object-contain sm:h-[18px]" />
          </div>
        ) : null}

        <div className="mt-2.5 sm:mt-3">
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
            <span className="break-words text-[15px] font-bold leading-none text-[#111111] sm:text-[18px]">
              {displayPrice}
            </span>
            {oldPrice ? (
              <span className="text-[11px] font-medium text-[#94a3b8] line-through sm:text-[12px]">
                {oldPrice}
              </span>
            ) : null}
          </div>

          {savingsText ? (
            <div className="mt-1 text-[11px] font-semibold text-[#0f766e] sm:text-[12px]">
              {savingsText}
            </div>
          ) : null}
        </div>

        {footer ? (
          <div
            className="mt-auto pt-3"
            onClick={
              footerStopsClick
                ? (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                  }
                : undefined
            }
          >
            {footer}
          </div>
        ) : null}
      </div>
    </WrapperTag>
  );
}
