import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Project from "@/app/models/Project";
import Home from "@/app/models/Home";
import { verifyAdmin } from "@/lib/verifyAdmin";
import "@/app/models/Sector";
import CertificationBadge from "@/app/models/CertificationBadge";
import { resolveCertificationBadge, type CertificationBadgeLite } from "@/lib/resolveCertificationBadge";
import "@/app/models/Service";
import { getServiceMap } from "../../../../helpers/getServiceMap";
import type { ProjectType } from "@/app/models/Project";
import type { Types } from "mongoose";
import ProjectOrder from "@/app/models/ProjectOrder";
import { isValidOrderKey } from "@/lib/countryCodes";
import { applyProjectOrder, type SavedProjectOrder } from "@/lib/projectOrder";

/* ================= TYPES ================= */

type LocationCity = {
  _id: Types.ObjectId;
  name?: string;
  name_ar?: string;
  code?: string;
};

type HomeLean = {
  sixthSection?: {
    cities?: LocationCity[];
  };
};

type LocationDTO = {
  _id: string;
  name?: string;
  name_ar?: string;
  code?: string;
};

type ProjectItem = ProjectType["projects"][number];

/* ========================================= */

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const id = request.nextUrl.searchParams.get("id");
    const slug = request.nextUrl.searchParams.get("slug");

    const serviceMap = await getServiceMap();

    /* ---------- LOCATION MAP ---------- */
    const home = (await Home.findOne(
      {},
      { "sixthSection.cities": 1, _id: 0 }
    ).lean()) as HomeLean | null;

    const locationMap = new Map<string, LocationDTO>();

    home?.sixthSection?.cities?.forEach((city) => {
      locationMap.set(city._id.toString(), {
        _id: city._id.toString(),
        name: city.name,
        name_ar: city.name_ar,
        code: city.code || "",
      });
    });
    /* ---------------------------------- */

    const project = await Project.findOne({})
      .populate("projects.secondSection.sector", "name name_ar _id")
      .lean<ProjectType>();

    if (!project) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      );
    }

    // the admin (logged in) gets every project; the website gets only the visible ones.
    // Missing isHidden (older projects) means visible. Read-only filter: nothing is written.
    const isAdmin = await verifyAdmin(request);
    const visibleProjects = isAdmin
      ? project.projects
      : project.projects.filter((p) => !p.isHidden);

    /* ---------- MAPPER ---------- */
    const mapProject = (p: ProjectItem) => {
const services =
  Array.isArray(p.secondSection?.service)
    ? p.secondSection.service
      // services hidden in this project (admin Hide toggle) are left out for the website
      // (details tabs + projects filter); the admin still gets them. Read-only: nothing is written.
      .filter((s: any) => isAdmin || !s?.hidden)
      .map((s: any) => {
        const serviceId = s.serviceId?.toString();
        const serviceDetails = serviceMap.get(serviceId);

        return {
          serviceId,
          hidden: !!s.hidden,

          // ✅ ADD THESE
          serviceName: serviceDetails?.title || "",
          serviceName_ar: serviceDetails?.title_ar || "",

          firstSection: s.firstSection || {
            title: "",
            title_ar: "",
            description: "",
            description_ar: "",
          },

          secondSection: s.secondSection || {
            title: "",
            title_ar: "",
            description: "",
            description_ar: "",
          },

          mepDisplayType: s.mepDisplayType === "list" ? "list" : "accordion",
          accordionTitle: s.accordionTitle || "",

          items: Array.isArray(s.items)
            ? s.items.map((item: any) => ({
                title: item.title || "",
                description: item.description || "",
              }))
            : [],

          images: Array.isArray(s.images)
            ? s.images.map((img: any) =>
                typeof img === "string" ? { url: img } : img
              )
            : [],
        };
      })
    : [];

      const locationId = p.secondSection?.location;
      const location =
        typeof locationId === "string"
          ? locationMap.get(locationId) ?? null
          : null;

      return {
        ...p,
        secondSection: {
          ...p.secondSection,
          service: services, // ✅ ARRAY
          location,
        },
      };
    };

    /* ----------------------------- */

    /* ===== SINGLE PROJECT BY ID ===== */
    if (id) {
      const found = visibleProjects.find(
        (p) => p._id.toString() === id
      );

      if (!found) {
        return NextResponse.json(
          { message: "Project not found" },
          { status: 404 }
        );
      }

      return NextResponse.json(
        {
          data: mapProject(found),
          message: "Project fetched successfully",
        },
        { status: 200 }
      );
    }

    /* ===== SINGLE PROJECT BY SLUG ===== */
    if (slug) {
      // "Next Project" follows the projects listing order: ?order=<country / AFRICA key> (the visitor's, sent by
      // the project page) puts that key's saved CMS order first, exactly like the /projects page; none = global order
      const orderKey = request.nextUrl.searchParams.get("order") || "";
      const savedOrder = isValidOrderKey(orderKey)
        ? await ProjectOrder.findOne({ key: orderKey }, { key: 1, projectIds: 1, _id: 0 }).lean<SavedProjectOrder>()
        : null;
      const sequence = applyProjectOrder(
        visibleProjects,
        savedOrder ? { key: savedOrder.key, projectIds: (savedOrder.projectIds || []).map(String) } : undefined,
        (p) => p._id.toString(),
        (p) => {
          const locationId = p.secondSection?.location;
          return typeof locationId === "string" ? locationMap.get(locationId)?.code : "";
        }
      );

      const index = sequence.findIndex(
        (p) => p.slug === slug
      );

      if (index === -1) {
        return NextResponse.json(
          { message: "Project not found" },
          { status: 404 }
        );
      }

      const current = sequence[index];
      // next among the visible projects only, so a hidden project is never linked from the website
      const nextProject =
        sequence[index + 1] ?? sequence[0];

      return NextResponse.json(
        {
          data: mapProject(current),
          nextProject,
          message: "Project fetched successfully",
        },
        { status: 200 }
      );
    }

    /* ===== ALL PROJECTS, LIST VIEW (?view=list) ===== */
    // The /projects listing only reads card + filter fields, so send just those (the full list is ~1MB, mostly
    // detail-page content). Same visibility rules and mapping as below; keys are copied only when present so
    // useApplyLang's `key_ar in obj` fallback behaves exactly as with the full response.
    type Loose = Record<string, unknown>;
    const pick = (obj: unknown, keys: string[]) => {
      const out: Loose = {};
      if (!obj || typeof obj !== "object") return out;
      keys.forEach((k) => {
        if (k in obj) out[k] = (obj as Loose)[k];
      });
      return out;
    };

    /* ===== ALL PROJECTS, SUMMARY (?view=summary) ===== */
    // Home page (ongoing count per sector + clickable map cities) and Global Presence (clickable map cities) read
    // only status / sector / location, so send just those, as-is (same visibility rules and mapping as below).
    if (request.nextUrl.searchParams.get("view") === "summary") {
      return NextResponse.json(
        {
          data: {
            ...project,
            projects: visibleProjects.map((p) => {
              const mapped = mapProject(p) as unknown as Loose;
              return {
                ...pick(mapped, ["_id"]),
                secondSection: pick(mapped.secondSection, ["status", "sector", "location"]),
              };
            }),
          },
          message: "Projects fetched successfully",
        },
        { status: 200 }
      );
    }

    if (request.nextUrl.searchParams.get("view") === "list") {

      // card badge: the shared one picked from Projects > Certifications
      const badgeDocs = await CertificationBadge.find({}).lean<CertificationBadgeLite[]>();
      const badgeMap = new Map(badgeDocs.map((b) => [String(b._id), b]));

      const toListItem = (p: ProjectItem) => {
        const mapped = mapProject(p) as unknown as Loose;
        const second = (mapped.secondSection || {}) as Loose;
        const items = (second.items || []) as { key?: string }[];
        const services = (second.service || []) as { serviceId?: string; hidden?: boolean }[];
        return {
          ...pick(mapped, [
            "_id",
            "slug",
            "thumbnail",
            "thumbnailAlt",
            "thumbnailAlt_ar",
          ]),
          ...resolveCertificationBadge(p, badgeMap),
          firstSection: pick(mapped.firstSection, ["title", "title_ar"]),
          secondSection: {
            ...pick(second, ["sector", "location", "status"]),
            // the list card only looks up the first "BUA" row (items.find(key includes "BUA")), so keeping just
            // those rows, in order, gives the same result without the client / consultant / ... rows
            ...("items" in second ? { items: items.filter((i) => i?.key?.includes("BUA")) } : {}),
            // filter needs only the id + per-project hide flag (already filtered for the website above)
            service: services.map((s) => ({ serviceId: s.serviceId, hidden: s.hidden })),
          },
        };
      };

      return NextResponse.json(
        {
          data: {
            ...project,
            projects: visibleProjects.map(toListItem),
          },
          message: "Projects fetched successfully",
        },
        { status: 200 }
      );
    }

    /* ===== ALL PROJECTS ===== */
    return NextResponse.json(
      {
        data: {
          ...project,
          projects: visibleProjects.map(mapProject),
        },
        message: "Projects fetched successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

/* ================= PATCH ================= */

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const id = request.nextUrl.searchParams.get("id");
    const isAdmin = await verifyAdmin(request);

    if (!isAdmin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!id) {
      const project = await Project.findOne({});
      project.bannerAlt = body.bannerAlt
      project.banner = body.banner
      project.metaTitle = body.metaTitle
      project.metaDescription = body.metaDescription
      project.bannerAlt_ar = body.bannerAlt_ar,
        project.pageTitle_ar = body.pageTitle_ar,
        project.metaTitle_ar = body.metaTitle_ar,
        project.metaDescription_ar = body.metaDescription_ar,
        project.script = body.script,
        project.script_ar = body.script_ar,
        project.firstSection = body.firstSection
      await project.save()
      return NextResponse.json(
        { data: project, message: "Project updated successfully" },
        { status: 200 }
      );
    }

    await connectDB();
    const project = await Project.findOne({});

    if (!project) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      );
    }

    const found = project.projects.find(
      (p: ProjectItem) => p._id.toString() === id
    );

    if (!found) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      );
    }

    // visibility is changed only by the eye toggle (/api/admin/project/visibility), never by the edit form
    delete body.isHidden;
    Object.assign(found, body);
    await project.save({ validateBeforeSave: false });

    return NextResponse.json(
      { data: project, message: "Project updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

/* ================= POST ================= */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const isAdmin = await verifyAdmin(request);

    if (!isAdmin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const project = await Project.findOne({});

    if (!project) {
      return NextResponse.json(
        { message: "Project container not found" },
        { status: 404 }
      );
    }

    project.projects.push(body);
    await project.save({ validateBeforeSave: false });

    return NextResponse.json(
      { data: project, message: "Project created successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

/* ================= DELETE ================= */

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("id");
    const isAdmin = await verifyAdmin(request);

    if (!isAdmin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!id) {
      return NextResponse.json(
        { message: "Invalid request" },
        { status: 400 }
      );
    }

    await connectDB();
    const project = await Project.findOne({});

    if (!project) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 }
      );
    }

    project.projects = project.projects.filter(
      (p: ProjectItem) => p._id.toString() !== id
    );

    await project.save();

    return NextResponse.json(
      { data: project, message: "Project deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
