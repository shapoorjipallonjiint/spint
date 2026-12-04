import DesignStudio from "@/app/models/DesignStudio";
import Engineering from "@/app/models/Engineering";
import Facade from "@/app/models/Facade";
import IntegratedFacilityManagement from "@/app/models/IntegratedFacilityManagement";
import InteriorDesign from "@/app/models/InteriorDesign";
import Mep from "@/app/models/Mep";
import Water from "@/app/models/Water";
import type { ServiceSlug } from "@/lib/serviceRegistry";
import { Types } from "mongoose";

type ServiceLean = {
  _id: Types.ObjectId;
  pageTitle: string;
  pageTitle_ar?: string;
  title: 1;
  title_ar:1
};

// the service's fixed slug comes from its collection (never the editable `link` / name), as in the visibility API
type ServiceEntry = ServiceLean & { slug: ServiceSlug };

export async function getServiceMap() {
  const services = await Promise.all([
    DesignStudio.find({}, { _id: 1, pageTitle: 1, pageTitle_ar: 1,title: 1, title_ar:1 }).lean<ServiceLean[]>()
      .then((docs) => docs.map((doc): ServiceEntry => ({ ...doc, slug: "design-studio" }))),
    Engineering.find({}, { _id: 1, pageTitle: 1, pageTitle_ar: 1,title: 1, title_ar:1 }).lean<ServiceLean[]>()
      .then((docs) => docs.map((doc): ServiceEntry => ({ ...doc, slug: "engineering-construction" }))),
    Facade.find({}, { _id: 1, pageTitle: 1, pageTitle_ar: 1,title: 1, title_ar:1 }).lean<ServiceLean[]>()
      .then((docs) => docs.map((doc): ServiceEntry => ({ ...doc, slug: "facade" }))),
    IntegratedFacilityManagement.find({}, { _id: 1, pageTitle: 1, pageTitle_ar: 1,title: 1, title_ar:1 }).lean<ServiceLean[]>()
      .then((docs) => docs.map((doc): ServiceEntry => ({ ...doc, slug: "integrated-facility-management" }))),
    InteriorDesign.find({}, { _id: 1, pageTitle: 1, pageTitle_ar: 1,title: 1, title_ar:1 }).lean<ServiceLean[]>()
      .then((docs) => docs.map((doc): ServiceEntry => ({ ...doc, slug: "interior-design" }))),
    Mep.find({}, { _id: 1, pageTitle: 1, pageTitle_ar: 1,title: 1, title_ar:1 }).lean<ServiceLean[]>()
      .then((docs) => docs.map((doc): ServiceEntry => ({ ...doc, slug: "mep" }))),
    Water.find({}, { _id: 1, pageTitle: 1, pageTitle_ar: 1,title: 1, title_ar:1 }).lean<ServiceLean[]>()
      .then((docs) => docs.map((doc): ServiceEntry => ({ ...doc, slug: "water" }))),
  ]);

  const serviceMap = new Map<string, ServiceEntry>();

  services.flat().forEach((service) => {
    serviceMap.set(service._id.toString(), service);
  });

  return serviceMap;
}
