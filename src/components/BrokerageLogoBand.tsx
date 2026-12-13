import evVillaDark from "@/assets/engel-volkers-villa-logo.webp.asset.json";

const BrokerageLogoBand = ({ privateSeller = false }: { privateSeller?: boolean }) => (
  <div className={`brokerage-logo-band${privateSeller ? " brokerage-logo-band--private" : ""} w-full flex flex-col justify-center items-center gap-4 md:gap-5`}>
    <img
      src={evVillaDark.url}
      alt="Engel & Völkers"
      title="Brokered by Engel & Völkers Austin"
      className="w-full max-w-[155.7px] h-auto object-contain"
      loading="lazy"
      decoding="async"
      width={664}
      height={276}
    />
  </div>
);

export default BrokerageLogoBand;
