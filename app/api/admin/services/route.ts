import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { readHiddenServiceSlugs, readServiceOrder } from "@/lib/serviceVisibility";
import { SERVICE_SLUG_BY_TYPE, sortByServiceOrder } from "@/lib/serviceRegistry";

import DesignStudio from "@/app/models/DesignStudio";
import Engineering from "@/app/models/Engineering";
import Facade from "@/app/models/Facade";
import IntegratedFacilityManagement from "@/app/models/IntegratedFacilityManagement";
import InteriorDesign from "@/app/models/InteriorDesign";
import Mep from "@/app/models/Mep";
import Water from "@/app/models/Water";

export async function GET() {
  try {
    await connectDB();

    const collections = await Promise.all([
      Engineering.find({}, { _id: 1, pageTitle: 1, pageTitle_ar:1,title: 1, title_ar:1,description: 1, description_ar:1,homeImage:1,homeImageAlt:1,link:1 }).lean(),
      Mep.find({}, { _id: 1, pageTitle: 1, pageTitle_ar:1,title: 1, title_ar:1,description: 1, description_ar:1,homeImage:1,homeImageAlt:1,link:1 }).lean(),
      InteriorDesign.find({}, { _id: 1, pageTitle: 1, pageTitle_ar:1,title: 1, title_ar:1,description: 1, description_ar:1,homeImage:1,homeImageAlt:1,link:1 }).lean(),
      Facade.find({}, { _id: 1, pageTitle: 1, pageTitle_ar:1,title: 1, title_ar:1,description: 1, description_ar:1,homeImage:1,homeImageAlt:1,link:1 }).lean(),
      IntegratedFacilityManagement.find({}, { _id: 1, pageTitle: 1, pageTitle_ar:1,title: 1, title_ar:1,description: 1, description_ar:1,homeImage:1,homeImageAlt:1,link:1 }).lean(),
      Water.find({}, { _id: 1, pageTitle: 1, pageTitle_ar:1,title: 1, title_ar:1,description: 1, description_ar:1,homeImage:1,homeImageAlt:1,link:1 }).lean(),
      DesignStudio.find({}, { _id: 1, pageTitle: 1, pageTitle_ar:1,title: 1, title_ar:1,description: 1, description_ar:1,homeImage:1,homeImageAlt:1,link:1 }).lean(),
    ]);

    // same order as the queries above (it used to be alphabetical, which gave every service the wrong type)
    const types = [
      "Engineering",
      "Mep",
      "InteriorDesign",
      "Facade",
      "IntegratedFacilityManagement",
      "Water",
      "DesignStudio",
    ];

    // services hidden in admin (Services > Main); returned with a flag, never removed here, so the admin keeps them
    const hiddenSlugs = await readHiddenServiceSlugs();
    // display order set in admin (Services > Main); unchanged when never reordered
    const serviceOrder = await readServiceOrder();

    const unifiedData = collections.flatMap((items, index) => {
      // fixed slug of this service (not the free-text `link` stored on the document)
      const slug = SERVICE_SLUG_BY_TYPE[types[index]];
      return items.map((item) => ({
        _id: item._id,
        pageTitle: item.pageTitle,
        title: item.title,
        title_ar: item.title_ar,
        description: item.description,
        homeImage:item.homeImage,
        homeImageAlt:item.homeImageAlt,
        link: slug,
        type: types[index],
        slug,
        hidden: hiddenSlugs.includes(slug),
      }));
    });

    return NextResponse.json(
      {
        message: "Page services fetched successfully",
        data: sortByServiceOrder(unifiedData, serviceOrder, (item) => (item.link ? String(item.link) : null)),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
