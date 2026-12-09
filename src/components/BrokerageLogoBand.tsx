import evEchelonLogo from "@/assets/engel-volkers-echelon-logo.png.asset.json";

const BrokerageLogoBand = ({ privateSeller = false }: { privateSeller?: boolean }) => (
  <div className={`brokerage-logo-band${privateSeller ? " brokerage-logo-band--private" : ""} w-full flex flex-col justify-center items-center gap-4 md:gap-5`}>
    <img
      src={evEchelonLogo.url}
      alt="Engel & Völkers Echelon Property Group logo"
      title="Brokered by Engel & Völkers Austin"
      className="w-full max-w-[260px] h-auto object-contain"
      loading="lazy"
      decoding="async"
      width={1916}
      height={398}
    />
  </div>
);

export default BrokerageLogoBand;
