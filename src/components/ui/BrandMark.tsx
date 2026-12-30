import { assetUrl } from "@/lib/assets";

/** Logo "trăng rời lá" cạnh tên nhà ở thanh trên cùng (vẽ bằng art/logo.py). */
export function BrandMark() {
  return <img className="brand-mark" src={assetUrl("/assets/logo/nho.png")} width={32} height={32} alt="" />;
}
