export default function LandingPageShell({
  railItems,
  selectedKey,
  onSelect,
  renderRailItem,
  children,
}) {
  return (
    <section className="min-h-screen bg-[#f3f4f6] px-4 py-4 sm:px-5 sm:py-5 lg:px-6 lg:py-6">
      <div className="page-shell">
        <div className="rounded-[24px] border border-slate-200 bg-white shadow-sm">
          <div className="grid grid-cols-1 xl:grid-cols-[258px_minmax(0,1fr)] 2xl:grid-cols-[286px_minmax(0,1fr)]">
            <aside className="border-b border-slate-200 bg-[#fafafa] p-4 lg:p-[18px] xl:border-b-0 xl:border-r xl:p-4.5">
              <div className="space-y-2">
                {railItems.map((item) =>
                  renderRailItem({
                    item,
                    isActive: item.key === selectedKey,
                    onSelect: () => onSelect(item.key),
                  })
                )}
              </div>
            </aside>

            <div className="p-4.5 sm:p-5 lg:p-6 xl:p-6.5">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
