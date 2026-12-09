import evDevServices from "@/assets/engel-volkers-development-services.svg.asset.json";

const BrokerageLogoBand = ({ privateSeller = false }: { privateSeller?: boolean }) => (
  <div className={`brokerage-logo-band${privateSeller ? " brokerage-logo-band--private" : ""} w-full flex flex-col justify-center items-center gap-4 md:gap-5`}>
    <img
      src={evDevServices.url}
      alt="Engel & Völkers Development Services"
      title="Brokered by Engel & Völkers Austin"
      width={521}
      height={103}
      className="w-[240px] sm:w-[280px] md:w-[320px] h-auto object-contain"
      loading="lazy"
      decoding="async"
    />
  </div>
);

export default BrokerageLogoBand;
