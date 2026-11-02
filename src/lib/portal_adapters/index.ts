import { PortalAdapter } from "./adapterInterface";
import { PmKisanPortalAdapter } from "./pmKisanAdapter";
import { PmayGPortalAdapter } from "./pmayGAdapter";
import { LadliBehnaPortalAdapter } from "./ladliBehnaAdapter";
import { PmJayPortalAdapter } from "./pmJayAdapter";
import { NsapPortalAdapter } from "./nsapAdapter";
import { GenericPortalAdapter } from "./genericAdapter";

export * from "./adapterInterface";
export * from "./pmKisanAdapter";
export * from "./pmayGAdapter";
export * from "./ladliBehnaAdapter";
export * from "./pmJayAdapter";
export * from "./nsapAdapter";
export * from "./genericAdapter";

export function getPortalAdapter(schemeId: string): PortalAdapter {
  switch (schemeId) {
    case "scheme_pm_kisan":
      return new PmKisanPortalAdapter();
    case "scheme_pmay_g":
      return new PmayGPortalAdapter();
    case "scheme_mp_ladli_behna":
      return new LadliBehnaPortalAdapter();
    case "scheme_pm_jay":
      return new PmJayPortalAdapter();
    case "scheme_nsap_ignoaps":
      return new NsapPortalAdapter();
    default:
      return new GenericPortalAdapter(schemeId);
  }
}
