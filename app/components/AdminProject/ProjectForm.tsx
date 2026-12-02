"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import React, { useEffect, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { LANG_TAB_FORM_ID, useAdminLangTab } from "@/contexts/adminLangTab";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import { ImageUploader } from "@/components/ui/image-uploader";
import Image from "next/image";
import { RiAiGenerateText } from "react-icons/ri";
import { closestCorners, DndContext, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import ImageCard from "./ImageCard";
import { TbReorder } from "react-icons/tb";
import { GiConfirmed } from "react-icons/gi";
import AdminItemContainer from "../common/AdminItemContainer";
import { RiDeleteBinLine, RiEyeLine, RiEyeOffLine } from "react-icons/ri";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { statusData } from "./statusData";
const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });
import "react-quill-new/dist/quill.snow.css";
import dynamic from "next/dynamic";
import { ServiceItemsEditor } from './ServiceItemEditor';
import { XIcon } from "lucide-react"

import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import { FaRegEdit } from "react-icons/fa";
import { ServiceImagesEditor } from "./ServiceImageEditor";

// true when a project's service entry has any content (EN/AR text, MEP items or images),
// so unticking it would lose data and needs a confirmation first
type ServiceEntryContent = {
    firstSection?: Record<string, unknown>;
    secondSection?: Record<string, unknown>;
    accordionTitle?: string;
    items?: { title?: string; description?: string }[];
    images?: ({ url?: string } | string)[];
};
const hasServiceContent = (s: ServiceEntryContent | undefined): boolean => {
    if (!s) return false;
    const strip = (v: unknown) => (typeof v === "string" ? v.replace(/<[^>]*>/g, "").trim() : "");
    const texts = [s.firstSection, s.secondSection].flatMap((sec) =>
        sec ? [sec.title, sec.title_ar, sec.description, sec.description_ar] : []
    );
    return (
        texts.some((t) => strip(t)) ||
        !!strip(s.accordionTitle) ||
        (Array.isArray(s.items) && s.items.some((i) => strip(i?.title) || strip(i?.description))) ||
        (Array.isArray(s.images) && s.images.some((img) => (typeof img === "string" ? img : img?.url)))
    );
};

const UNTICK_SERVICE_CONFIRM =
    "This service has content in this project. Unticking it will delete that content when you save.\n\nTo keep the content and only remove it from the website, use the eye icon instead.\n\nDelete it anyway?";


export interface ProjectFormProps {
    firstSection: {
        title: string;
        title_ar: string;
        subTitle: string;
        subTitle_ar: string;
        coverImage?: string;
        coverImageAlt?: string;
        coverImageAlt_ar?: string;
        // optional extra banner images shown next to coverImage on the project page
        additionalCoverImages?: { image: string; imageAlt?: string; imageAlt_ar?: string }[];
        // banner layout for several cover images; missing means "landscape" (slider)
        coverLayout?: "landscape" | "portrait";
        status: string;
    };
    secondSection: {
        title: string;
        title_ar: string;
        location: string;
        sector: string[];
        service: {
            serviceId: string;
            // hidden on the website for this project only; content is kept
            hidden?: boolean;
            firstSection: {
                title: string;
                title_ar: string;
                description: string;
                description_ar: string;
            },
            secondSection: {
                title: string;
                title_ar: string;
                description: string;
                description_ar: string;
            },
            mepDisplayType?: "accordion" | "list";
            accordionTitle?: string;
            items?: {
                title: string;
                description: string;
            }[]
            images: { url: string }[]
        }[];
        status: string;
        project: string;
        project_ar: string;
        items: {
            key: string;
            key_ar: string;
            value: string;
            value_ar: string;
            hidden?: boolean;
        }[];
    };
    thirdSection: {
        title: string;
        title_ar: string;
        items: {
            number: string;
            number_ar: string;
            value: string;
            value_ar: string;
        }[];
    };
    fourthSection: {
        title: string;
        title_ar: string;
        description: string;
        description_ar: string;
        scopeDescription: string;
        scopeDescription_ar: string;
    };
    images: string[];
    sixthSection: {
        title: string;
        title_ar: string;
        subTitle: string;
        subTitle_ar: string;
        email: string;
        email_ar: string;
    };
    slug: string;
    thumbnail?: string;
    thumbnailAlt?: string;
    thumbnailAlt_ar?: string;
    certificationBadgeId?: string;
    metaTitle: string;
    metaTitle_ar: string;
    metaDescription: string;
    metaDescription_ar: string;
    script?: string;
    script_ar?: string;
}

// one row of the certification badge dropdown (also shown in the closed trigger): thumbnail + name
const BadgeOption = ({ image, label, hint }: { image?: string; label: string; hint?: string }) => (
    <span className="flex items-center gap-3 py-0.5">
        {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
                src={image}
                alt=""
                className="h-9 w-9 shrink-0 object-contain rounded-md bg-neutral-900 p-1 ring-1 ring-black/10"
            />
        ) : (
            <span className="h-9 w-9 shrink-0 rounded-md border border-dashed border-black/25 bg-neutral-50" />
        )}
        <span className="flex flex-col text-left leading-tight">
            <span className="text-sm font-medium text-black/90">{label}</span>
            {hint && <span className="text-xs text-black/45">{hint}</span>}
        </span>
    </span>
);

const ProjectForm = ({ editMode }: { editMode?: boolean }) => {
    const router = useRouter();
    const { id } = useParams();

    const [sectorList, setSectorList] = useState<{ _id: string; name: string; name_ar: string }[]>([]);
    const [locationList, setLocationList] = useState<{ _id: string; name: string; name_ar: string }[]>([]);
    const [serviceList, setServiceList] = useState<
        { _id: string; pageTitle: string; pageTitle_ar: string; title_ar: string; hidden?: boolean }[]
    >([]);
    const [reorderMode, setReorderMode] = useState(false);
    // shared badges from Projects > Certifications
    const [badgeList, setBadgeList] = useState<{ _id: string; name: string; image: string; alt?: string }[]>([]);

    const [openIndex, setOpenIndex] = React.useState<number | null>(null);

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        control,
        formState: { errors },
    } = useForm<ProjectFormProps>({
        defaultValues: {
            secondSection: {
                service: [],
                items: [],
                title: "",
                title_ar: "",
                location: "",
                sector: [],
                status: "",
            },
            images: [],
        },
    });

    // English / Arabic tabs in the top bar (contexts/adminLangTab): one language column at a time; both stay
    // mounted (only hidden), so switching never loses typing and one Submit still saves both languages
    const { enabled: langTabs, lang, showErrors } = useAdminLangTab();
    const langColumn = (column: "en" | "ar", base: string) => `${base} ${langTabs && lang !== column ? "hidden" : ""}`;

    const {
        fields: secondSectionItems,
        append: secondSectionAppend,
        remove: secondSectionRemove,
    } = useFieldArray({
        control,
        name: "secondSection.items",
    });

    const {
        fields: thirdSectionItems,
        append: thirdSectionAppend,
        remove: thirdSectionRemove,
    } = useFieldArray({
        control,
        name: "thirdSection.items",
    });


    // extra banner images (firstSection.additionalCoverImages) - kept in the form like any other firstSection field
    const additionalCoverImages = watch("firstSection.additionalCoverImages") || [];
    const addAdditionalCoverImage = () =>
        setValue("firstSection.additionalCoverImages", [
            ...additionalCoverImages,
            { image: "", imageAlt: "", imageAlt_ar: "" },
        ]);
    const removeAdditionalCoverImage = (index: number) =>
        setValue(
            "firstSection.additionalCoverImages",
            additionalCoverImages.filter((_, i) => i !== index)
        );

    const handleAddProject = async (data: ProjectFormProps) => {
        try {
            const response = await fetch(editMode ? `/api/admin/project?id=${id}` : `/api/admin/project`, {
                method: editMode ? "PATCH" : "POST",
                body: JSON.stringify(data),
            });
            if (response.ok) {
                const data = await response.json();
                toast.success(data.message);
                router.push("/4dm1n-5p1nt/projects");
            }
        } catch {
        }
    };

    const fetchProjectData = async () => {
        try {
            const response = await fetch(`/api/admin/project?id=${id}`);
            if (response.ok) {
                const data = await response.json();
                setValue("firstSection", data.data.firstSection);
                setValue("secondSection.items", data.data.secondSection.items);
                setValue("thirdSection", data.data.thirdSection);
                setValue("thirdSection.items", data.data.thirdSection.items);
                setValue("fourthSection", data.data.fourthSection);
                setValue("sixthSection", data.data.sixthSection);
                setValue("thumbnail", data.data?.thumbnail);
                setValue("thumbnailAlt", data.data?.thumbnailAlt);
                setValue("thumbnailAlt_ar", data.data?.thumbnailAlt_ar);
                setValue("certificationBadgeId", data.data?.certificationBadgeId || "");
                setValue("metaTitle", data.data.metaTitle);
                setValue("metaTitle_ar", data.data.metaTitle_ar);
                setValue("metaDescription", data.data.metaDescription);
                setValue("metaDescription_ar", data.data.metaDescription_ar);
                setValue("script", data.data.script ?? "");
                setValue("script_ar", data.data.script_ar ?? "");
                setValue("images", data.data.images);
                setValue("slug", data.data.slug);
                setImageUrls(data.data.images);
                setValue("secondSection", {
                    ...data.data.secondSection,
                    sector: data.data.secondSection.sector?.map((s: any) => s._id) || [],
                    location: data.data.secondSection.location?._id || "",
                    // service: data.data.secondSection.service._id || "",
                    service: data.data.secondSection.service.map((s: any) => ({
                        ...s,
                        images: Array.isArray(s.images)
                            ? s.images.map((img: any) =>
                                typeof img === "string" ? { url: img } : img
                            )
                            : [],
                    })),
                });
            } else {
                const data = await response.json();
                toast.error(data.message);
            }
        } catch {
        }
    };

    const fetchLocation = async () => {
        try {
            const response = await fetch("/api/admin/home/countries");
            if (response.ok) {
                const data = await response.json();
                setLocationList(data.data);
            }
        } catch {
        }
    };

    const fetchSector = async () => {
        try {
            const response = await fetch("/api/admin/project/sector");
            if (response.ok) {
                const data = await response.json();
                setSectorList(data.data);
            }
        } catch {
        }
    };

    const fetchService = async () => {
        try {
            const response = await fetch("/api/admin/services");
            if (response.ok) {
                const data = await response.json();
                setServiceList(data.data);
            }
        } catch {
        }
    };

    useEffect(() => {
        fetch("/api/admin/project/certification", { cache: "no-store" })
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => setBadgeList(data?.data || []))
            .catch(() => {});
    }, []);

    // badge dropdown: a shared badge id from Projects > Certifications, or "none"
    const badgeId = watch("certificationBadgeId");
    const badgeChoice = badgeId || "none";
    const chosenBadgeImage = badgeId ? badgeList.find((b) => b._id === badgeId)?.image : undefined;
    const handleBadgeChoice = (value: string) => setValue("certificationBadgeId", value === "none" ? "" : value);

    useEffect(() => {
        if (editMode) {
            fetchLocation()
                .then(() => fetchSector())
                .then(() => fetchService())
                .then(() => fetchProjectData());
        } else {
            fetchLocation()
                .then(() => fetchSector())
                .then(() => fetchService());
        }
    }, []);

    useEffect(() => {
        if (watch("slug") === undefined) return;
        const slug = watch("slug").replace(/\s+/g, "-");
        setValue("slug", slug);
    }, [watch("slug")]);

    const handleAutoGenerate = () => {
        const name = watch("firstSection.title");
        if (!name) return;
        const slug = name
            .toLowerCase()
            .trim()
            // drop apostrophes and thousands separators instead of turning them into hyphens (SEO):
            // "King's" -> "kings", "4,000" -> "4000"
            .replace(/['’]/g, "")
            .replace(/(\d),(?=\d)/g, "$1")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
        setValue("slug", slug);
    };

    const [imageUrls, setImageUrls] = useState<string[]>([]);
    const handleImageUpload = async (uploadedUrl: string) => {
        setImageUrls((prev) => [...prev, uploadedUrl]);
        setValue("images", [...imageUrls, uploadedUrl]);
    };

    const handleRemoveImage = (indexToRemove: number) => {
        setImageUrls((prev) => prev.filter((_, index) => index !== indexToRemove));
        setValue(
            "images",
            imageUrls.filter((_, index) => index !== indexToRemove),
        );
    };

    const getTaskPos = (id: string) => imageUrls.findIndex((item: string) => item == id);
    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (!over || active.id === over.id) return;

        const oldIndex = getTaskPos(active.id as string);
        const newIndex = getTaskPos(over.id as string);

        const newPosition = arrayMove(imageUrls, oldIndex, newIndex);
        setImageUrls(newPosition);
        setValue("images", newPosition);
    };

    const secondStatus = watch("secondSection.status");

    useEffect(() => {
        if (secondStatus) {
            setValue("firstSection.status", secondStatus);
        }
    }, [secondStatus, setValue]);

    return (
        <form id={LANG_TAB_FORM_ID} className={langTabs ? "grid grid-cols-1 gap-10" : "grid grid-cols-2 gap-10"} onSubmit={handleSubmit(handleAddProject, showErrors)}>
            {/*English Version */}
            <div className={langColumn("en", "flex flex-col gap-5 rounded-md")}>
                <AdminItemContainer>
                    <Label className="" main>
                        First Section
                    </Label>
                    <div className="p-5 rounded-md flex flex-col gap-5">
                        <div>
                            <Label className="">Title</Label>
                            <Input
                                type="text"
                                placeholder="Title"
                                {...register("firstSection.title", { required: "Title is required" })}
                            />
                            {errors.firstSection?.title && (
                                <p className="text-red-500">{errors.firstSection.title.message}</p>
                            )}
                        </div>

                        <div>
                            <Label className="">Sub Title (optional)</Label>
                            {/* optional: left empty, no subtitle is shown under the project title */}
                            <Input type="text" placeholder="Sub Title" {...register("firstSection.subTitle")} />
                        </div>

                        <div>
                            <Label className="flex gap-2 items-center mb-1">
                                Slug
                                <div
                                    className="flex gap-2 items-center bg-green-600 text-white p-1 rounded-md cursor-pointer w-fit"
                                    onClick={handleAutoGenerate}
                                >
                                    <p>Auto Generate</p>
                                    <RiAiGenerateText />
                                </div>
                            </Label>
                            <Input
                                type="text"
                                placeholder="Slug"
                                {...register("slug", {
                                    required: "Slug is required",
                                    pattern: {
                                        value: /^[a-z0-9]+(-[a-z0-9]+)*$/,
                                        message:
                                            "Slug must contain only lowercase letters, numbers, and hyphens (no spaces)",
                                    },
                                })}
                            />
                            {errors.slug && <p className="text-red-500">{errors.slug.message}</p>}
                        </div>

                        {/* banner images group: cover image, layout and additional images, boxed to set it apart from the other fields */}
                        <div className="flex flex-col gap-2">
                        <Label className="">Cover Image</Label>
                        <div className="flex flex-col gap-5 border border-black/20 rounded-md p-4">
                        <div className="grid grid-cols-1 gap-2">
                            <div>
                                <div>
                                    <ImageUploader
                                        onChange={(url) => setValue("firstSection.coverImage", url)}
                                        value={watch("firstSection.coverImage")}
                                    />
                                    {/* {errors.firstSection?.coverImage && (
                                        <p className="text-red-500">{errors.firstSection.coverImage.message}</p>
                                    )} */}
                                </div>
                                <div>
                                    <Label className="">Cover Image Alt</Label>
                                    <Input type="text" placeholder="Alt Tag" {...register("firstSection.coverImageAlt")} />
                                    {/* {errors.firstSection?.coverImageAlt && (
                                        <p className="text-red-500">{errors.firstSection.coverImageAlt.message}</p>
                                    )} */}
                                </div>
                            </div>
                        </div>

                        {/* Banner layout toggle: only changes how the cover images are shown on the website.
                            The images themselves are not touched, so switching never removes anything. */}
                        <Controller
                            name="firstSection.coverLayout"
                            control={control}
                            render={({ field }) => {
                                const isPortrait = field.value === "portrait";
                                return (
                                    <div className="flex flex-col gap-2">
                                        <Label className="font-bold">Cover Image Layout</Label>
                                        <div className="inline-flex w-fit rounded-md border overflow-hidden">
                                            <button
                                                type="button"
                                                onClick={() => field.onChange("landscape")}
                                                className={`px-4 py-2 text-sm ${!isPortrait ? "bg-primary text-white" : "bg-white"}`}
                                            >
                                                Landscape
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => field.onChange("portrait")}
                                                className={`px-4 py-2 text-sm border-l ${isPortrait ? "bg-primary text-white" : "bg-white"}`}
                                            >
                                                Portrait Split
                                            </button>
                                        </div>
                                        <p className="text-xs text-gray-500">
                                            Landscape shows the cover images as a slider; Portrait Split shows them side by side in equal columns.
                                            Applies when there is more than one cover image. Switching does not delete any images.
                                        </p>
                                    </div>
                                );
                            }}
                        />

                        {/* Additional cover images: shown with the cover image on the project page (slider or equal split, per the layout above) */}
                        <div className="grid grid-cols-1 gap-2">
                            <div className="flex items-center justify-between">
                                <Label className="font-bold">Additional Cover Images (optional)</Label>
                                <Button type="button" addItem onClick={addAdditionalCoverImage}>
                                    Add Image
                                </Button>
                            </div>
                            {additionalCoverImages.map((img, index) => (
                                <div key={index} className="relative grid grid-cols-1 gap-2 border border-black/10 rounded-md p-3">
                                    <RiDeleteBinLine
                                        onClick={() => removeAdditionalCoverImage(index)}
                                        className="absolute top-3 right-3 cursor-pointer text-red-600 z-10"
                                    />
                                    <Label className="">Image {index + 2}</Label>
                                    <ImageUploader
                                        onChange={(url) => setValue(`firstSection.additionalCoverImages.${index}.image`, url)}
                                        value={img?.image}
                                    />
                                    <Label className="">Image {index + 2} Alt</Label>
                                    <Input
                                        type="text"
                                        placeholder="Alt Tag"
                                        {...register(`firstSection.additionalCoverImages.${index}.imageAlt`)}
                                    />
                                </div>
                            ))}
                        </div>
                        </div>
                        </div>

                        <div className="grid grid-cols-1 gap-2">
                            <div>
                                <div>
                                    <Label className="">Thumbnail</Label>
                                    <ImageUploader
                                        onChange={(url) => setValue("thumbnail", url)}
                                        value={watch("thumbnail")}
                                    />
                                    {/* {errors.thumbnail && <p className="text-red-500">{errors.thumbnail.message}</p>} */}
                                </div>
                                <div>
                                    <Label className="">Thumbnail Alt</Label>
                                    <Input type="text" placeholder="Alt Tag" {...register("thumbnailAlt")} />
                                    {/* {errors.thumbnailAlt && <p className="text-red-500">{errors.thumbnailAlt.message}</p>} */}
                                </div>
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                {/* Certification badge (e.g. LEED Gold): shown on the project's listing card, top-left of the thumbnail */}
                <AdminItemContainer>
                    <Label className="" main>
                        Certification Badge
                    </Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <p className="text-sm text-black/60">
                            Optional. Choose a certification (e.g. LEED Gold) to show on this project&apos;s card in the projects
                            listing. Badges are added and edited in Projects &gt; Certifications.
                        </p>
                        <div className="w-full max-w-sm flex flex-col gap-1">
                            <Label className="">Badge</Label>
                            <Select value={badgeChoice} onValueChange={handleBadgeChoice}>
                                <SelectTrigger className="h-auto min-h-14 py-2 bg-white shadow-sm hover:border-black/40 transition-colors">
                                    <SelectValue placeholder="No badge" />
                                </SelectTrigger>
                                <SelectContent className="max-h-80 bg-white">
                                    <SelectItem value="none" className="py-2 cursor-pointer">
                                        <BadgeOption label="No badge" hint="Card shows no certification" />
                                    </SelectItem>
                                    {badgeList.map((badge) => (
                                        <SelectItem key={badge._id} value={badge._id} className="py-2 cursor-pointer">
                                            <BadgeOption image={badge.image} label={badge.name} hint={badge.alt || undefined} />
                                        </SelectItem>
                                    ))}
                                    {/* picked badge was deleted from the list: keep the value selectable so it is visible */}
                                    {badgeId && !badgeList.some((b) => b._id === badgeId) && (
                                        <SelectItem value={badgeId} className="py-2 cursor-pointer">
                                            <BadgeOption label="Deleted certification" hint="Card shows no badge" />
                                        </SelectItem>
                                    )}
                                </SelectContent>
                            </Select>
                            {badgeList.length === 0 && (
                                <p className="text-xs text-black/45">No certifications yet. Add them in Projects &gt; Certifications.</p>
                            )}
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label className="" main>
                        Second Section
                    </Label>
                    <div className="p-5 rounded-md flex flex-col gap-7">
                        {/* <div>
                            <Label className="">Title</Label>
                            <Input
                                type="text"
                                placeholder="Title"
                                {...register("secondSection.title", { required: "Title is required" })}
                            />
                            {errors.secondSection?.title && (
                                <p className="text-red-500">{errors.secondSection.title.message}</p>
                            )}
                        </div> */}

                        {/* basics: country, status and project name side by side */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex flex-col gap-2">
                            <Label className="">Country</Label>
                            <Controller
                                name="secondSection.location"
                                control={control}
                                rules={{ required: "Location is required" }}
                                render={({ field }) => (
                                    <Select onValueChange={field.onChange} value={field.value} defaultValue="">
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select Location" />
                                        </SelectTrigger>
                                        <SelectContent className="max-h-[280px] overflow-y-scroll bg-white">
                                            {locationList.map((item, index) => (
                                                <SelectItem key={index} value={item._id} className="hover:bg-gray-200">
                                                    {item.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            {errors.secondSection?.location && (
                                <p className="text-red-500">{errors.secondSection.location.message}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label className="">Status</Label>
                            <Controller
                                name="secondSection.status"
                                control={control}
                                rules={{ required: "Status is required" }}
                                render={({ field }) => (
                                    <Select onValueChange={field.onChange} value={field.value} defaultValue="">
                                        <SelectTrigger className="w-full bg-white">
                                            <SelectValue placeholder="Select Status" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white">
                                            {statusData.map((item, index) => (
                                                <SelectItem key={index} value={item.name} className="hover:bg-gray-200">
                                                    {item.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            {errors.secondSection?.status && (
                                <p className="text-red-500">{errors.secondSection.status.message}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label className="">Project</Label>
                            <Input
                                type="text"
                                placeholder="Project"
                                {...register("secondSection.project")}
                            />
                        </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label className="">Sector</Label>
                            <Controller
                                name="secondSection.sector"
                                control={control}
                                rules={{ required: "Select at least one sector" }}
                                render={({ field }) => (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
                                        {sectorList.map((item) => {
                                            const selected = field.value?.includes(item._id);

                                            return (
                                                <label key={item._id} className={`flex items-center gap-2.5 rounded-md border px-3 py-2.5 text-sm cursor-pointer transition-colors ${selected ? "border-primary bg-primary/5 text-black" : "border-gray-200 bg-white hover:bg-gray-50"}`}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selected}
                                                        onChange={() => {
                                                            if (selected) {
                                                                field.onChange(field.value.filter((v) => v !== item._id));
                                                            } else {
                                                                field.onChange([...(field.value || []), item._id]);
                                                            }
                                                        }}
                                                    />
                                                    {item.name}
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                            />
                            {errors.secondSection?.sector && (
                                <p className="text-red-500">{errors.secondSection.sector.message}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label className="">Service</Label>
                            {/* <Controller
                                name="secondSection.service"
                                control={control}
                                rules={{ required: "Service is required" }}
                                render={({ field }) => (
                                    <Select onValueChange={field.onChange} value={field.value} defaultValue="">
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select Service" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {serviceList.map((item, index) => (
                                                <SelectItem key={index} value={item._id} className="hover:bg-gray-200">
                                                    {item.pageTitle}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            /> */}
                            <Controller
                                name="secondSection.service"
                                control={control}

                                render={({ field }) => (
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                                        {serviceList.map((item, index) => {
                                            const serviceIndex = field.value?.findIndex(
                                                (s) => s.serviceId === item._id
                                            );

                                            const selected = serviceIndex !== -1;



                                            return (
                                                <div key={item._id} className={`flex items-center justify-between gap-3 rounded-md border px-3 py-2.5 text-sm transition-colors ${selected ? "border-primary bg-primary/5" : "border-gray-200 bg-white hover:bg-gray-50"}`}>
                                                    <label key={item._id} className="flex items-center gap-2.5 cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={selected}
                                                            onChange={() => {
                                                                if (selected) {
                                                                    // unticking removes the content on save, so ask first when there is any
                                                                    if (hasServiceContent(field.value[serviceIndex]) && !window.confirm(UNTICK_SERVICE_CONFIRM)) return;
                                                                    field.onChange(field.value.filter((s) => s.serviceId !== item._id));
                                                                } else {
                                                                    field.onChange([
                                                                        ...(field.value || []),
                                                                        {
                                                                            serviceId: item._id,
                                                                            firstSection: {
                                                                                title: "",
                                                                                title_ar: "",
                                                                                description: "",
                                                                                description_ar: "",
                                                                            },
                                                                            secondSection: {
                                                                                title: "",
                                                                                title_ar: "",
                                                                                description: "",
                                                                                description_ar: "",
                                                                            },
                                                                            items: item.pageTitle.includes("MEP") ? [] : undefined,
                                                                            images: []
                                                                        },
                                                                    ]);
                                                                }
                                                            }}
                                                        />
                                                        {item.pageTitle}
                                                        {item.hidden && <span className="ms-2 text-xs text-red-600">(Hidden on website)</span>}
                                                        {selected && field.value[serviceIndex]?.hidden && <span className="ms-2 text-xs text-amber-600">(Hidden in this project)</span>}
                                                    </label>
                                                    {selected && (
                                                        <button
                                                            type="button"
                                                            className="ms-auto me-3 cursor-pointer"
                                                            title={field.value[serviceIndex]?.hidden ? "Hidden in this project — click to show" : "Shown in this project — click to hide"}
                                                            onClick={() =>
                                                                field.onChange(field.value.map((s, i) => (i === serviceIndex ? { ...s, hidden: !s.hidden } : s)))
                                                            }
                                                        >
                                                            {field.value[serviceIndex]?.hidden ? <RiEyeOffLine className="text-gray-400" /> : <RiEyeLine className="text-gray-700" />}
                                                        </button>
                                                    )}
                                                    {item.pageTitle.includes("MEP") && serviceIndex !== -1 && (
                                                        <FaRegEdit
                                                            className="cursor-pointer"
                                                            onClick={() =>
                                                                setOpenIndex(openIndex === serviceIndex ? null : serviceIndex)
                                                            }
                                                        />
                                                    )}
                                                    {item.pageTitle.includes("MEP") && openIndex === serviceIndex && (
                                                        <>
                                                            {/* Overlay (same as SheetOverlay) */}
                                                            <div
                                                                className="fixed inset-0 z-50 bg-black/10 backdrop-blur-xs transition-opacity duration-100"
                                                                onClick={() => setOpenIndex(null)}
                                                            />

                                                            {/* Sheet Content clone */}
                                                            <div
                                                                className="fixed z-50 flex flex-col gap-4 bg-background text-sm shadow-lg transition duration-200 ease-in-out 
                 inset-y-0 right-0 h-full w-1/2 border-l"
                                                                onClick={(e) => e.stopPropagation()}
                                                            >
                                                                {/* Close button (same as Sheet) */}
                                                                <button
                                                                    onClick={() => setOpenIndex(null)}
                                                                    className="absolute top-3 right-3 p-2"
                                                                >
                                                                    <XIcon />
                                                                </button>

                                                                {/* Header */}
                                                                <div className="p-4 flex flex-col gap-0.5">
                                                                    <h2 className="text-base font-medium">Edit MEP Content</h2>
                                                                </div>

                                                                {/* Body */}
                                                                <div className="flex-1 overflow-y-auto">
                                                                    {/* Layout toggle: only switches which content the website shows.
                                                                        Accordion items and list content are stored separately, so nothing is cleared. */}
                                                                    <Controller
                                                                        name={`secondSection.service.${serviceIndex}.mepDisplayType`}
                                                                        control={control}
                                                                        render={({ field: layoutField }) => {
                                                                            const isList = layoutField.value === "list";
                                                                            return (
                                                                                <div className="px-5 pt-2 flex flex-col gap-2">
                                                                                    <Label className="font-bold">Layout</Label>
                                                                                    <div className="inline-flex w-fit rounded-md border overflow-hidden">
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() => layoutField.onChange("accordion")}
                                                                                            className={`px-4 py-2 text-sm ${!isList ? "bg-primary text-white" : "bg-white"}`}
                                                                                        >
                                                                                            Accordion
                                                                                        </button>
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() => layoutField.onChange("list")}
                                                                                            className={`px-4 py-2 text-sm border-l ${isList ? "bg-primary text-white" : "bg-white"}`}
                                                                                        >
                                                                                            Title &amp; Description
                                                                                        </button>
                                                                                    </div>
                                                                                    <p className="text-xs text-gray-500">
                                                                                        Switching layout does not delete content. The other layout&apos;s content is kept and can be switched back anytime.
                                                                                    </p>

                                                                                    {isList && (
                                                                                        <div className="flex flex-col gap-4 pt-3">
                                                                                            <div>
                                                                                                <Label className="">Title</Label>
                                                                                                <Input
                                                                                                    type="text"
                                                                                                    placeholder="Title"
                                                                                                    {...register(`secondSection.service.${serviceIndex}.secondSection.title`)}
                                                                                                />
                                                                                            </div>
                                                                                            <div>
                                                                                                <Label className="">Description</Label>
                                                                                                <Controller
                                                                                                    name={`secondSection.service.${serviceIndex}.secondSection.description`}
                                                                                                    control={control}
                                                                                                    render={({ field }) => (
                                                                                                        <ReactQuill
                                                                                                            theme="snow"
                                                                                                            value={field.value}
                                                                                                            onChange={field.onChange}
                                                                                                        />
                                                                                                    )}
                                                                                                />
                                                                                            </div>
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                            );
                                                                        }}
                                                                    />

                                                                    {/* kept mounted (only hidden) in list mode so accordion items stay untouched */}
                                                                    <div className={watch(`secondSection.service.${serviceIndex}.mepDisplayType`) === "list" ? "hidden" : ""}>
                                                                        <div className="px-5 pt-5 flex flex-col gap-2">
                                                                            <Label className="font-bold">Title <span className="font-normal text-gray-500">(optional)</span></Label>
                                                                            <Input
                                                                                type="text"
                                                                                placeholder="e.g. MEP Work"
                                                                                {...register(`secondSection.service.${serviceIndex}.accordionTitle`)}
                                                                            />
                                                                        </div>
                                                                        <ServiceItemsEditor
                                                                            control={control}
                                                                            register={register}
                                                                            serviceIndex={serviceIndex}
                                                                            selected={selected}
                                                                            errors={errors}
                                                                        />
                                                                    </div>

                                                                    <div className="p-5">
                                                                        <div className="flex justify-between items-center">
                                                                            <Label className="block text-sm">Images</Label>
                                                                        </div>
                                                                        {/* <div className="mt-2">
                                                                            <ImageUploader onChange={handleImageUpload} deleteAfterUpload={true} multiple={true} />
                                                                        </div> */}
                                                                        <div className="mt-4 grid grid-cols-1 gap-4">
                                                                            <ServiceImagesEditor
                                                                                control={control}
                                                                                serviceIndex={serviceIndex}
                                                                            />
                                                                        </div>
                                                                    </div>

                                                                </div>

                                                                {/* Footer */}
                                                                <div className="p-4 mt-auto flex flex-col gap-2">
                                                                    <Button
                                                                        className="bg-primary text-white"
                                                                        onClick={() => setOpenIndex(null)}
                                                                    >
                                                                        Save
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        </>
                                                    )}

                                                    {!item.pageTitle.includes("MEP") && <Sheet open={openIndex === serviceIndex}
                                                        onOpenChange={(open) => setOpenIndex(open ? serviceIndex : null)}>
                                                        <SheetTrigger asChild>
                                                            {serviceIndex !== -1 && <FaRegEdit className="cursor-pointer" />}
                                                        </SheetTrigger>
                                                        <SheetContent className="h-[400px] overflow-y-auto">
                                                            <SheetHeader>
                                                                <SheetTitle>Edit Content</SheetTitle>
                                                                {/* <SheetDescription>
                                                                    Reorder items here. Click save when you&apos;re done.
                                                                </SheetDescription> */}
                                                            </SheetHeader>
                                                            {!item.pageTitle.includes("MEP") ? <div className="grid flex-1 content-start gap-3 px-4">
                                                                <AdminItemContainer>
                                                                    <Label className="" main>
                                                                        First Section
                                                                    </Label>
                                                                    <div className="p-5 rounded-md flex flex-col gap-5">
                                                                        <div>
                                                                            <Label className="">Title</Label>
                                                                            <Input
                                                                                type="text"
                                                                                placeholder="Title"
                                                                                {...register(`secondSection.service.${serviceIndex}.firstSection.title`)}
                                                                            />
                                                                            {errors?.secondSection?.service?.[serviceIndex]?.firstSection?.title && (
                                                                                <p className="text-red-500">{errors.secondSection?.service?.[serviceIndex]?.firstSection?.title.message}</p>
                                                                            )}
                                                                        </div>

                                                                        <div>
                                                                            <Label className="">Description</Label>
                                                                            <Textarea

                                                                                placeholder="Description"
                                                                                {...register(`secondSection.service.${serviceIndex}.firstSection.description`)}
                                                                            />
                                                                            {errors?.secondSection?.service?.[serviceIndex]?.firstSection?.description && (
                                                                                <p className="text-red-500">{errors.secondSection?.service?.[serviceIndex]?.firstSection?.description.message}</p>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </AdminItemContainer>


                                                                <AdminItemContainer>
                                                                    <Label className="" main>
                                                                        Second Section
                                                                    </Label>
                                                                    <div className="p-5 rounded-md flex flex-col gap-5">
                                                                        <div>
                                                                            <Label className="">Title</Label>
                                                                            <Input
                                                                                type="text"
                                                                                placeholder="Title"
                                                                                {...register(`secondSection.service.${serviceIndex}.secondSection.title`)}
                                                                            />
                                                                            {errors.secondSection?.service?.[serviceIndex]?.secondSection?.title && (
                                                                                <p className="text-red-500">{errors.secondSection?.service?.[serviceIndex]?.secondSection?.title.message}</p>
                                                                            )}
                                                                        </div>

                                                                        <div>
                                                                            <Label className="">Description</Label>
                                                                            <Controller
                                                                                name={`secondSection.service.${serviceIndex}.secondSection.description`}
                                                                                control={control}
                                                                                render={({ field }) => {
                                                                                    return (
                                                                                        <ReactQuill
                                                                                            theme="snow"
                                                                                            value={field.value}
                                                                                            onChange={field.onChange}
                                                                                        />
                                                                                    );
                                                                                }}
                                                                            />
                                                                            {/* <Textarea

                                                                                placeholder="Description"
                                                                                {...register(`secondSection.service.${serviceIndex}.secondSection.description`, {
                                                                                    validate: (value) => {
                                                                                        if (!selected) return true; // skip validation
                                                                                        return value?.trim() !== "" || "Description is required";
                                                                                    }
                                                                                })}
                                                                            /> */}
                                                                            {errors.secondSection?.service?.[serviceIndex]?.secondSection?.description && (
                                                                                <p className="text-red-500">{errors.secondSection?.service?.[serviceIndex]?.secondSection?.description.message}</p>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </AdminItemContainer>

                                                                <div className="p-5">
                                                                    <div className="flex justify-between items-center">
                                                                        <Label className="block text-sm">Images</Label>
                                                                    </div>
                                                                    {/* <div className="mt-2">
                                                                            <ImageUploader onChange={handleImageUpload} deleteAfterUpload={true} multiple={true} />
                                                                        </div> */}
                                                                    <div className="mt-4 grid grid-cols-1 gap-4">
                                                                        <ServiceImagesEditor
                                                                            control={control}
                                                                            serviceIndex={serviceIndex}
                                                                        />
                                                                    </div>
                                                                </div>

                                                            </div> : (

                                                                // <ServiceItemsEditor
                                                                //     control={control}
                                                                //     register={register}
                                                                //     serviceIndex={serviceIndex}
                                                                //     selected={selected}
                                                                //     errors={errors}
                                                                // />
                                                                null
                                                            )}
                                                            <SheetFooter>
                                                                {/* <Button type="submit">Save changes</Button> */}
                                                                <SheetClose asChild>
                                                                    <Button variant="outline" className="bg-primary text-white">Save</Button>
                                                                </SheetClose>
                                                            </SheetFooter>
                                                        </SheetContent>
                                                    </Sheet>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            />

                            {errors.secondSection?.service && (
                                <p className="text-red-500">{errors.secondSection.service.message}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label className="">Items</Label>
                            <div className="flex flex-col gap-3">
                                {secondSectionItems.map((field, index) => (
                                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3 relative rounded-md border border-gray-200 bg-gray-50/60 p-4 pt-9">
                                        <span className="absolute top-3 left-4 text-xs font-medium text-gray-500">Item {index + 1}</span>
                                        <div className="absolute top-3 right-4 flex items-center gap-3">
                                            {/* eye: hide/show this row on the site; the key and value stay saved (shared by English and Arabic) */}
                                            <Controller
                                                name={`secondSection.items.${index}.hidden`}
                                                control={control}
                                                render={({ field: { value, onChange } }) =>
                                                    value ? (
                                                        <RiEyeOffLine
                                                            title="Hidden on the site — click to show"
                                                            onClick={() => onChange(false)}
                                                            className="cursor-pointer text-gray-400"
                                                        />
                                                    ) : (
                                                        <RiEyeLine
                                                            title="Shown on the site — click to hide"
                                                            onClick={() => onChange(true)}
                                                            className="cursor-pointer text-gray-700"
                                                        />
                                                    )
                                                }
                                            />
                                            <RiDeleteBinLine
                                                onClick={() => secondSectionRemove(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className=" font-bold">Key</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Key"
                                                    {...register(`secondSection.items.${index}.key`)}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className=" font-bold">Value</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Value"
                                                    {...register(`secondSection.items.${index}.value`)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                <div className="flex justify-end">
                                    <Button
                                        type="button"
                                        className=""
                                        addItem
                                        onClick={() =>
                                            secondSectionAppend({ key: "", value: "", key_ar: "", value_ar: "" })
                                        }
                                    >
                                        Add Item
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label className="" main>
                        Third Section
                    </Label>
                    <div className="p-5 flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    {...register("thirdSection.title")}
                                />
                                {errors.thirdSection?.title && (
                                    <p className="text-red-500">{errors.thirdSection?.title.message}</p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label className=" font-bold">Items</Label>
                            <div className="border p-2 rounded-md flex flex-col gap-5">
                                {thirdSectionItems.map((field, index) => (
                                    <div key={field.id} className="grid grid-cols-2 gap-2 relative border-b  pb-5">
                                        <div className="absolute top-2 right-2">
                                            <RiDeleteBinLine
                                                onClick={() => thirdSectionRemove(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className=" font-bold">Number</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Number"
                                                    {...register(`thirdSection.items.${index}.number`)}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className=" font-bold">Value</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Number"
                                                    {...register(`thirdSection.items.${index}.value`)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                <div className="flex justify-end">
                                    <Button
                                        type="button"
                                        className=""
                                        addItem
                                        onClick={() =>
                                            thirdSectionAppend({ number: "", value: "", number_ar: "", value_ar: "" })
                                        }
                                    >
                                        Add Item
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label className="" main>
                        Fourth Section
                    </Label>
                    <div className="p-5 flex flex-col gap-2 h-[500px]">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    {...register("fourthSection.title")}
                                />
                                {errors.fourthSection?.title && (
                                    <p className="text-red-500">{errors.fourthSection?.title.message}</p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Description</Label>
                                <Textarea
                                    placeholder="Description"
                                    {...register("fourthSection.description")}
                                />
                                {errors.fourthSection?.description && (
                                    <p className="text-red-500">{errors.fourthSection?.description.message}</p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Scope Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    value={"Scope of MEP Work"}
                                    disabled
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label className="font-bold">Scope Description</Label>
                                <Controller
                                    name={`fourthSection.scopeDescription`}
                                    control={control}
                                    render={({ field }) => {
                                        return (
                                            <ReactQuill
                                                theme="snow"
                                                value={field.value}
                                                onChange={field.onChange}
                                            />
                                        );
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <div className="flex flex-col gap-2 p-5 rounded-md bg-white shadow-md">
                    <div>
                        <div className="flex justify-between items-center">
                            <Label className="block text-sm">Images</Label>
                            <Button
                                className="bg-green-600 text-white"
                                type="button"
                                onClick={() => setReorderMode(!reorderMode)}
                            >
                                {reorderMode ? <GiConfirmed /> : <TbReorder />}
                            </Button>
                        </div>
                        <div className="mt-2">
                            <ImageUploader onChange={handleImageUpload} deleteAfterUpload={true} multiple={true} />
                        </div>

                        {reorderMode && (
                            <div className="mt-4 grid grid-cols-3 gap-4">
                                <DndContext collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
                                    <SortableContext items={imageUrls} strategy={verticalListSortingStrategy}>
                                        {imageUrls.map((url, index) => (
                                            <ImageCard
                                                key={url}
                                                url={url}
                                                index={index}
                                                handleRemoveImage={handleRemoveImage}
                                                id={url}
                                            />
                                        ))}
                                    </SortableContext>
                                </DndContext>
                            </div>
                        )}

                        {!reorderMode && (
                            <div className="mt-4 grid grid-cols-3 gap-4">
                                {imageUrls.map((url, index) => (
                                    <div key={index} className="relative h-40">
                                        <Image
                                            src={url}
                                            alt={`Uploaded image ${index + 1}`}
                                            className="h-full w-full object-cover rounded-lg"
                                            width={100}
                                            height={100}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveImage(index)}
                                            className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <AdminItemContainer>
                    <Label className="" main>
                        Sixth Section
                    </Label>
                    <div className="p-5 flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    {...register("sixthSection.title", {
                                        required: "Title is required",
                                    })}
                                />
                                {errors.sixthSection?.title && (
                                    <p className="text-red-500">{errors.sixthSection?.title.message}</p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Sub Title</Label>
                                <Input
                                    placeholder="Sub Title"
                                    {...register("sixthSection.subTitle", {
                                        required: "Sub Title is required",
                                    })}
                                />
                                {errors.sixthSection?.subTitle && (
                                    <p className="text-red-500">{errors.sixthSection?.subTitle.message}</p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Email</Label>
                                <Input
                                    placeholder="Email"
                                    {...register("sixthSection.email", {
                                        required: "Email is required",
                                    })}
                                />
                                {errors.sixthSection?.email && (
                                    <p className="text-red-500">{errors.sixthSection?.email.message}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                {/* SEO: same card as the other editors (used for this project's page title / description) */}
                <AdminItemContainer>
                    <Label main>SEO</Label>
                    <div className="p-5 flex flex-col gap-3">
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Meta Title</Label>
                            <Input type="text" placeholder="Meta Title" {...register("metaTitle")} />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Meta Description</Label>
                            <Input type="text" placeholder="Meta Description" {...register("metaDescription")} />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Script</Label>
                            <Textarea rows={5} dir="ltr" className="font-mono text-xs" placeholder='{"@context": "https://schema.org", ...}' {...register("script")} />
                            <p className="text-xs text-black/50">Structured data (JSON-LD) for this page. Paste the JSON or the full &lt;script type=&quot;application/ld+json&quot;&gt; tag; anything else is ignored.</p>
                        </div>
                    </div>
                </AdminItemContainer>
            </div>

            {/*Arabic Version */}
            <div className={langColumn("ar", "flex flex-col gap-5 rounded-md")}>
                <AdminItemContainer>
                    <Label className="" main>
                        First Section
                    </Label>
                    <div className="p-5 rounded-md flex flex-col gap-5">
                        <div>
                            <Label className="">Title</Label>
                            <Input type="text" placeholder="Title" {...register("firstSection.title_ar")} />
                        </div>

                        <div>
                            <Label className="">Sub Title</Label>
                            <Input type="text" placeholder="Sub Title" {...register("firstSection.subTitle_ar")} />
                        </div>

                        <div>
                            <Label className="flex gap-2 items-center mb-1">Slug</Label>
                            {/* read-only copy of the English slug (edited on the English side). Not register()ed: a second
                                registration makes the form read this disabled copy on every keystroke, which undid the
                                typing in the English Slug field */}
                            <Input disabled readOnly type="text" placeholder="Slug" value={watch("slug") || ""} />
                        </div>

                        <div className="grid grid-cols-1 gap-2">
                            <div>
                                <div>
                                    <Label className="">Cover Image</Label>
                                    <ImageUploader
                                        onChange={(url) => setValue("firstSection.coverImage", url)}
                                        value={watch("firstSection.coverImage")}
                                    />
                                    {/* {errors.firstSection?.coverImage && (
                                        <p className="text-red-500">{errors.firstSection.coverImage.message}</p>
                                    )} */}
                                </div>
                                <div>
                                    <Label className="">Cover Image Alt</Label>
                                    <Input
                                        type="text"
                                        placeholder="Alt Tag"
                                        {...register("firstSection.coverImageAlt_ar")}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Arabic alt text for the additional cover images (images are added in the English column) */}
                        {additionalCoverImages.length > 0 && (
                            <div className="grid grid-cols-1 gap-2">
                                <Label className="font-bold">Additional Cover Images</Label>
                                {additionalCoverImages.map((img, index) => (
                                    <div key={index} className="grid grid-cols-1 gap-2 border border-black/10 rounded-md p-3">
                                        {img?.image ? (
                                            <Image src={img.image} alt="" width={160} height={90} className="w-[160px] h-[90px] object-cover rounded" />
                                        ) : (
                                            <p className="text-sm text-black/50">Image {index + 2}: upload it in the English column</p>
                                        )}
                                        <Label className="">Image {index + 2} Alt</Label>
                                        <Input
                                            type="text"
                                            placeholder="Alt Tag"
                                            {...register(`firstSection.additionalCoverImages.${index}.imageAlt_ar`)}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-2">
                            <div>
                                <div>
                                    <Label className="">Thumbnail</Label>
                                    <ImageUploader
                                        onChange={(url) => setValue("thumbnail", url)}
                                        value={watch("thumbnail")}
                                    />
                                    {/* {errors.thumbnail && <p className="text-red-500">{errors.thumbnail.message}</p>} */}
                                </div>
                                <div>
                                    <Label className="">Thumbnail Alt</Label>
                                    <Input type="text" placeholder="Alt Tag" {...register("thumbnailAlt_ar")} />
                                </div>
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                {/* Certification badge: same image as the English side, only the alt text is per language */}
                <AdminItemContainer>
                    <Label className="" main>
                        Certification Badge
                    </Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <p className="text-sm text-black/60">
                            Same badge as the English side; choose it there. The Arabic alt text is set in Projects &gt;
                            Certifications.
                        </p>
                        <div>
                            <Label className="">Badge</Label>
                            {chosenBadgeImage ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={chosenBadgeImage}
                                    alt=""
                                    className="h-20 w-auto object-contain border border-black/10 rounded-md p-2 bg-white"
                                />
                            ) : (
                                <p className="text-sm text-black/40">No badge</p>
                            )}
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label className="" main>
                        Second Section
                    </Label>
                    <div className="p-5 rounded-md flex flex-col gap-7">
                        {/* <div>
                            <Label className="">Title</Label>
                            <Input type="text" placeholder="Title" {...register("secondSection.title_ar")} />
                        </div> */}

                        {/* basics: country, status and project name side by side */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex flex-col gap-2">
                            <Label className="">Country</Label>
                            <Controller
                                name="secondSection.location"
                                control={control}
                                rules={{ required: "Country is required" }}
                                render={({ field }) => (
                                    <Select disabled onValueChange={field.onChange} value={field.value} defaultValue="">
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Select Country" />
                                        </SelectTrigger>
                                        <SelectContent className="max-h-[280px] overflow-y-scroll bg-white">
                                            {locationList.map((item, index) => (
                                                <SelectItem key={index} value={item._id}>
                                                    {item.name_ar?.trim()
                                                        ? `${item.name_ar} (${item.name})`
                                                        : `${item.name}`}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            {errors.secondSection?.location && (
                                <p className="text-red-500">{errors.secondSection.location.message}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label className="">Status</Label>
                            <Controller
                                name="firstSection.status"
                                control={control}
                                rules={{ required: "Status is required" }}
                                render={({ field }) => (
                                    <Select disabled onValueChange={field.onChange} value={field.value} defaultValue="">
                                        <SelectTrigger className="w-full bg-white">
                                            <SelectValue placeholder="Select Status" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white">
                                            {statusData.map((item, index) => (
                                                <SelectItem key={index} value={item.name}>
                                                    {item.name_ar?.trim()
                                                        ? `${item.name_ar} (${item.name})`
                                                        : `${item.name}`}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            {errors.firstSection?.status && (
                                <p className="text-red-500">{errors.firstSection.status.message}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label className="">Project</Label>
                            <Input
                                type="text"
                                placeholder="Project"
                                {...register("secondSection.project_ar")}
                            />
                        </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label className="">Sector</Label>
                            <Controller
                                name="secondSection.sector"
                                control={control}
                                rules={{ required: "Select at least one sector" }}
                                render={({ field }) => (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
                                        {sectorList.map((item) => {
                                            const selected = field.value?.includes(item._id);

                                            return (
                                                <label key={item._id} className={`flex items-center gap-2.5 rounded-md border px-3 py-2.5 text-sm cursor-pointer transition-colors ${selected ? "border-primary bg-primary/5 text-black" : "border-gray-200 bg-white hover:bg-gray-50"}`}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selected}
                                                        onChange={() => {
                                                            if (selected) {
                                                                field.onChange(field.value.filter((v) => v !== item._id));
                                                            } else {
                                                                field.onChange([...(field.value || []), item._id]);
                                                            }
                                                        }}
                                                    />
                                                    {item.name}{" "}
                                                    <span className="text-primary text-sm">AR:({item.name_ar})</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                            />
                            {errors.secondSection?.sector && (
                                <p className="text-red-500">{errors.secondSection.sector.message}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label className="">Service</Label>
                            <Controller
                                name="secondSection.service"
                                control={control}
                                rules={{
                                    validate: (value) =>
                                        value?.length > 0 || "Select at least one service",
                                }}
                                render={({ field }) => (
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
                                        {serviceList.map((item, index) => {
                                            const serviceIndex = field.value?.findIndex(
                                                (s) => s.serviceId === item._id
                                            );

                                            const selected = serviceIndex !== -1;

                                            return (
                                                <div key={item._id} className={`flex items-center justify-between gap-3 rounded-md border px-3 py-2.5 text-sm transition-colors ${selected ? "border-primary bg-primary/5" : "border-gray-200 bg-white hover:bg-gray-50"}`}>
                                                    <label key={item._id} className="flex items-center gap-2.5 cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={selected}
                                                            onChange={() => {
                                                                if (selected) {
                                                                    // unticking removes the content on save, so ask first when there is any
                                                                    if (hasServiceContent(field.value[serviceIndex]) && !window.confirm(UNTICK_SERVICE_CONFIRM)) return;
                                                                    field.onChange(field.value.filter((s) => s.serviceId !== item._id));
                                                                } else {
                                                                    field.onChange([
                                                                        ...(field.value || []),
                                                                        {
                                                                            serviceId: item._id,
                                                                            firstSection: {
                                                                                title: "",
                                                                                title_ar: "",
                                                                                description: "",
                                                                                description_ar: "",
                                                                            },
                                                                            secondSection: {
                                                                                title: "",
                                                                                title_ar: "",
                                                                                description: "",
                                                                                description_ar: "",
                                                                            },
                                                                        },
                                                                    ]);
                                                                }
                                                            }}
                                                        />
                                                        {item.pageTitle}{" "}
                                                        <span className="text-primary text-sm">AR:({item.title_ar})</span>
                                                        {item.hidden && <span className="ms-2 text-xs text-red-600">(Hidden on website)</span>}
                                                        {selected && field.value[serviceIndex]?.hidden && <span className="ms-2 text-xs text-amber-600">(Hidden in this project)</span>}
                                                    </label>
                                                    {selected && (
                                                        <button
                                                            type="button"
                                                            className="ms-auto me-3 cursor-pointer"
                                                            title={field.value[serviceIndex]?.hidden ? "Hidden in this project — click to show" : "Shown in this project — click to hide"}
                                                            onClick={() =>
                                                                field.onChange(field.value.map((s, i) => (i === serviceIndex ? { ...s, hidden: !s.hidden } : s)))
                                                            }
                                                        >
                                                            {field.value[serviceIndex]?.hidden ? <RiEyeOffLine className="text-gray-400" /> : <RiEyeLine className="text-gray-700" />}
                                                        </button>
                                                    )}

                                                    <Sheet>
                                                        <SheetTrigger asChild>
                                                            <FaRegEdit />
                                                        </SheetTrigger>
                                                        <SheetContent>
                                                            <SheetHeader>
                                                                <SheetTitle>Edit Content</SheetTitle>
                                                                {/* <SheetDescription>
                                                                    Reorder items here. Click save when you&apos;re done.
                                                                </SheetDescription> */}
                                                            </SheetHeader>
                                                            <div className="grid flex-1 content-start gap-3 px-4">
                                                                <AdminItemContainer>
                                                                    <Label className="" main>
                                                                        First Section
                                                                    </Label>
                                                                    <div className="p-5 rounded-md flex flex-col gap-5">
                                                                        <div>
                                                                            <Label className="">Title</Label>
                                                                            <Input
                                                                                type="text"
                                                                                placeholder="Title"
                                                                                {...register(`secondSection.service.${serviceIndex}.firstSection.title_ar`)}
                                                                            />

                                                                        </div>

                                                                        <div>
                                                                            <Label className="">Description</Label>
                                                                            <Textarea

                                                                                placeholder="Description"
                                                                                {...register(`secondSection.service.${serviceIndex}.firstSection.description_ar`)}
                                                                            />

                                                                        </div>
                                                                    </div>
                                                                </AdminItemContainer>


                                                                <AdminItemContainer>
                                                                    <Label className="" main>
                                                                        Second Section
                                                                    </Label>
                                                                    <div className="p-5 rounded-md flex flex-col gap-5">
                                                                        <div>
                                                                            <Label className="">Title</Label>
                                                                            <Input
                                                                                type="text"
                                                                                placeholder="Title"
                                                                                {...register(`secondSection.service.${serviceIndex}.secondSection.title_ar`)}
                                                                            />

                                                                        </div>

                                                                        <div>
                                                                            <Label className="">Description</Label>
                                                                            <Controller
                                                                                name={`secondSection.service.${serviceIndex}.secondSection.description_ar`}
                                                                                control={control}

                                                                                render={({ field }) => {
                                                                                    return (
                                                                                        <ReactQuill
                                                                                            theme="snow"
                                                                                            value={field.value}
                                                                                            onChange={field.onChange}
                                                                                        />
                                                                                    );
                                                                                }}
                                                                            />
                                                                            {/* <Textarea

                                                                                placeholder="Description"
                                                                                {...register(`secondSection.service.${serviceIndex}.secondSection.description_ar`)}
                                                                            /> */}

                                                                        </div>
                                                                    </div>
                                                                </AdminItemContainer>

                                                            </div>
                                                            <SheetFooter>
                                                                {/* <Button type="submit">Save changes</Button> */}
                                                                <SheetClose asChild>
                                                                    <Button variant="outline" className="bg-primary text-white">Save</Button>
                                                                </SheetClose>
                                                            </SheetFooter>
                                                        </SheetContent>
                                                    </Sheet>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            />
                            {errors.secondSection?.service && (
                                <p className="text-red-500">{errors.secondSection.service.message}</p>
                            )}
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label className="">Items</Label>
                            <div className="flex flex-col gap-3">
                                {secondSectionItems.map((field, index) => (
                                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3 relative rounded-md border border-gray-200 bg-gray-50/60 p-4 pt-9">
                                        <span className="absolute top-3 left-4 text-xs font-medium text-gray-500">Item {index + 1}</span>
                                        <div className="absolute top-3 right-4 flex items-center gap-3">
                                            {/* eye: hide/show this row on the site; the key and value stay saved (shared by English and Arabic) */}
                                            <Controller
                                                name={`secondSection.items.${index}.hidden`}
                                                control={control}
                                                render={({ field: { value, onChange } }) =>
                                                    value ? (
                                                        <RiEyeOffLine
                                                            title="Hidden on the site — click to show"
                                                            onClick={() => onChange(false)}
                                                            className="cursor-pointer text-gray-400"
                                                        />
                                                    ) : (
                                                        <RiEyeLine
                                                            title="Shown on the site — click to hide"
                                                            onClick={() => onChange(true)}
                                                            className="cursor-pointer text-gray-700"
                                                        />
                                                    )
                                                }
                                            />
                                            <RiDeleteBinLine
                                                onClick={() => secondSectionRemove(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className=" font-bold">Key</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Key"
                                                    {...register(`secondSection.items.${index}.key_ar`)}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className=" font-bold">Value</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Value"
                                                    {...register(`secondSection.items.${index}.value_ar`)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                <div className="flex justify-end">
                                    <Button
                                        type="button"
                                        className=""
                                        addItem
                                        onClick={() =>
                                            secondSectionAppend({ key: "", value: "", key_ar: "", value_ar: "" })
                                        }
                                    >
                                        Add Item
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label className="" main>
                        Third Section
                    </Label>
                    <div className="p-5 flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Title</Label>
                                <Input type="text" placeholder="Title" {...register("thirdSection.title_ar")} />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label className=" font-bold">Items</Label>
                            <div className="border p-2 rounded-md flex flex-col gap-5">
                                {thirdSectionItems.map((field, index) => (
                                    <div key={field.id} className="grid grid-cols-2 gap-2 relative border-b  pb-5">
                                        <div className="absolute top-2 right-2">
                                            <RiDeleteBinLine
                                                onClick={() => thirdSectionRemove(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className=" font-bold">Number</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Number"
                                                    {...register(`thirdSection.items.${index}.number_ar`)}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className=" font-bold">Value</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Number"
                                                    {...register(`thirdSection.items.${index}.value_ar`)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                <div className="flex justify-end">
                                    <Button
                                        type="button"
                                        className=""
                                        addItem
                                        onClick={() =>
                                            thirdSectionAppend({ number: "", value: "", number_ar: "", value_ar: "" })
                                        }
                                    >
                                        Add Item
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label className="" main>
                        Fourth Section
                    </Label>
                    <div className="p-5 flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Title</Label>
                                <Input type="text" placeholder="Title" {...register("fourthSection.title_ar")} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Description</Label>
                                <Textarea placeholder="Description" {...register("fourthSection.description_ar")} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Scope Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    value={"Scope of MEP Work"}
                                    disabled
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label className="font-bold">Scope Description</Label>
                                <Controller
                                    name={`fourthSection.scopeDescription_ar`}
                                    control={control}
                                    render={({ field }) => {
                                        return (
                                            <ReactQuill
                                                theme="snow"
                                                value={field.value}
                                                onChange={field.onChange}
                                            />
                                        );
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <div className="flex flex-col gap-2 p-5 rounded-md bg-white shadow-md">
                    <div>
                        <div className="flex justify-between items-center">
                            <Label className="block text-sm">Images</Label>
                            <Button
                                className="bg-green-600 text-white"
                                type="button"
                                onClick={() => setReorderMode(!reorderMode)}
                            >
                                {reorderMode ? <GiConfirmed /> : <TbReorder />}
                            </Button>
                        </div>
                        <div className="mt-2">
                            <ImageUploader onChange={handleImageUpload} deleteAfterUpload={true} multiple={true} />
                        </div>

                        {reorderMode && (
                            <div className="mt-4 grid grid-cols-3 gap-4">
                                <DndContext collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
                                    <SortableContext items={imageUrls} strategy={verticalListSortingStrategy}>
                                        {imageUrls.map((url, index) => (
                                            <ImageCard
                                                key={url}
                                                url={url}
                                                index={index}
                                                handleRemoveImage={handleRemoveImage}
                                                id={url}
                                            />
                                        ))}
                                    </SortableContext>
                                </DndContext>
                            </div>
                        )}

                        {!reorderMode && (
                            <div className="mt-4 grid grid-cols-3 gap-4">
                                {imageUrls.map((url, index) => (
                                    <div key={index} className="relative h-40">
                                        <Image
                                            src={url}
                                            alt={`Uploaded image ${index + 1}`}
                                            className="h-full w-full object-cover rounded-lg"
                                            width={100}
                                            height={100}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveImage(index)}
                                            className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <AdminItemContainer>
                    <Label className="" main>
                        Sixth Section
                    </Label>
                    <div className="p-5 flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Title</Label>
                                <Input type="text" placeholder="Title" {...register("sixthSection.title_ar")} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Sub Title</Label>
                                <Input placeholder="Sub Title" {...register("sixthSection.subTitle_ar")} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className=" font-bold">Email</Label>
                                <Input placeholder="Email" {...register("sixthSection.email_ar")} />
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                {/* SEO: same card as the other editors (used for this project's page title / description) */}
                <AdminItemContainer>
                    <Label main>SEO</Label>
                    <div className="p-5 flex flex-col gap-3">
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Meta Title</Label>
                            <Input type="text" placeholder="Meta Title" {...register("metaTitle_ar")} />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Meta Description</Label>
                            <Input type="text" placeholder="Meta Description" {...register("metaDescription_ar")} />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Script</Label>
                            <Textarea rows={5} dir="ltr" className="font-mono text-xs" placeholder='{"@context": "https://schema.org", ...}' {...register("script_ar")} />
                            <p className="text-xs text-black/50">Structured data (JSON-LD) for this page. Paste the JSON or the full &lt;script type=&quot;application/ld+json&quot;&gt; tag; anything else is ignored. Empty = the English script is used.</p>
                        </div>
                    </div>
                </AdminItemContainer>
            </div>

            {/* with the language tabs, Submit sits in the top bar */}
            <div className={langTabs ? "hidden" : "col-span-2"}>
                <Button type="submit" className="cursor-pointer text-white w-full">
                    Submit
                </Button>
            </div>
        </form>
    );
};

export default ProjectForm;
