import {
  ShieldCheck,
  Truck,
  CreditCard,
  UserRound,
  FileBadge2,
  Headset,
} from "lucide-react";
import { whyChooseFeatures } from "../data/storeData";

const iconMap = {
  ShieldCheck,
  Truck,
  CreditCard,
  UserRound,
  FileBadge2,
  Headset,
};

export default function WhyChoose() {
  return (
    <section className="w-full py-9 sm:py-12">
      <div className="content-shell px-0">
        <div className="mb-7 text-center sm:mb-8">
          <h2 className="text-[20px] font-semibold text-gray-800 sm:text-[24px]">
            Why Choose <span className="font-bold text-[#111111]">Glowtronics</span>?
          </h2>

          <p className="mt-2 text-[13px] text-gray-500">
            Trusted. Scalable. Reliable.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {whyChooseFeatures.map((item, index) => {
            const Icon = iconMap[item.icon];

            return (
              <div
                key={index}
                className="group rounded-[10px] border border-gray-200 bg-white px-3 py-4 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:px-4 sm:py-5"
              >
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#f3f4f6] to-[#e5e7eb] shadow-inner transition-all duration-300 group-hover:scale-110 group-hover:shadow-md sm:mb-3.5 sm:h-12 sm:w-12">
                  {Icon ? (
                    <Icon
                      size={20}
                      strokeWidth={1.8}
                      className="text-[#111111] transition-all duration-300 group-hover:scale-110 group-hover:text-[#000000]"
                    />
                  ) : null}
                </div>

                <h3 className="text-[13px] font-semibold leading-tight text-gray-800 sm:text-[14px]">
                  {item.title}
                </h3>

                <p className="mt-1.5 text-[11px] leading-relaxed text-gray-500 sm:mt-2 sm:text-[12px]">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
