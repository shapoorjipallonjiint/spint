"use client";

import { useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { LANG_TAB_FORM_ID, useAdminLangTab } from "@/contexts/adminLangTab";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/ui/image-uploader";
import { RiDeleteBinLine } from "react-icons/ri";
import { Textarea } from "@/components/ui/textarea";
import AdminItemContainer from "@/app/components/common/AdminItemContainer";
import { FormError } from "@/app/components/common/FormError";
import { CollageZones } from "@/app/components/Community/CollageZones";

interface CommunityFormProps {
    metaTitle: string;
    metaTitle_ar?: string;

    metaDescription: string;
    metaDescription_ar?: string;
    script?: string;
    script_ar?: string;

    pageTitle: string;
    pageTitle_ar?: string;

    banner: string;
    bannerAlt: string;
    bannerAlt_ar?: string;

    firstSection: {
        title: string;
        title_ar?: string;

        description: string;
        description_ar?: string;

        items: {
            leftMost: {
                image: string;
            }[];

            leftColTop: {
                image: string;
            }[];

            leftColBottom: {
                image: string;
            }[];

            leftOfCenter: {
                image: string;
            }[];

            center: {
                image: string;
            }[];

            rightOfCenter: {
                image: string;
            }[];

            rightColTop: {
                image: string;
            }[];

            rightColBottom: {
                image: string;
            }[];

            rightMost: {
                image: string;
            }[];
        };
    };

    secondSection: {
        title: string;
        title_ar?: string;

        items: {
            title: string;
            title_ar?: string;

            description: string;
            description_ar?: string;

            icon: string;
            iconAlt: string;
            iconAlt_ar?: string;

            image: string;
            imageAlt: string;
            imageAlt_ar?: string;
        }[];
    };

    thirdSection: {
        title: string;
        title_ar?: string;

        items: {
            title: string;
            title_ar?: string;

            description: string;
            description_ar?: string;

            image: string;
            imageAlt: string;
            imageAlt_ar?: string;
        }[];
    };

    fourthSection: {
        title: string;
        title_ar?: string;

        items: {
            title: string;
            title_ar?: string;

            description?: string;
            description_ar?: string;

            date?: string;

            image: string;
            imageAlt: string;
            imageAlt_ar?: string;
        }[];
    };
}

export const FIRST_SECTION_ZONES = {
    leftMost: { label: "Left Most" },

    leftColTop: { label: "Left Column Top" },
    leftColBottom: { label: "Left Column Bottom" },

    leftOfCenter: { label: "Left of Center" },

    center: { label: "Center (Main)" },

    rightOfCenter: { label: "Right of Center" },

    rightColTop: { label: "Right Column Top" },
    rightColBottom: { label: "Right Column Bottom" },

    rightMost: { label: "Right Most" },
} as const;

export type FirstSectionZoneKey = keyof typeof FIRST_SECTION_ZONES;

const CommunityPage = () => {
    const {
        register,
        handleSubmit,
        setValue,
        control,
        formState: { errors },
    } = useForm<CommunityFormProps>({
        defaultValues: {
            firstSection: {
                items: {
                    leftMost: [],
                    leftColTop: [],
                    leftColBottom: [],
                    leftOfCenter: [],
                    center: [],
                    rightOfCenter: [],
                    rightColTop: [],
                    rightColBottom: [],
                    rightMost: [],
                },
            },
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

    const {
        fields: fourthSectionItems,
        append: fourthSectionAppend,
        remove: fourthSectionRemove,
    } = useFieldArray({
        control,
        name: "fourthSection.items",
    });

    const handleAddCommunity = async (data: CommunityFormProps) => {
        try {
            const response = await fetch(`/api/admin/community-engagement`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });
            if (response.ok) {
                const data = await response.json();
                alert(data.message);
                // router.push("/4dm1n-5p1nt/commitment");
            }
        } catch {
        }
    };

    const fetchSustainabilityData = async () => {
        try {
            const response = await fetch(`/api/admin/community-engagement`);
            if (response.ok) {
                const data = await response.json();
                setValue("banner", data.data.banner);
                setValue("bannerAlt", data.data.bannerAlt);
                setValue("bannerAlt_ar", data.data.bannerAlt_ar);
                setValue("pageTitle", data.data.pageTitle);
                setValue("pageTitle_ar", data.data.pageTitle_ar);
                setValue("metaTitle", data.data.metaTitle);
                setValue("metaTitle_ar", data.data.metaTitle_ar);
                setValue("metaDescription", data.data.metaDescription);
                setValue("metaDescription_ar", data.data.metaDescription_ar);
                setValue("script", data.data.script ?? "");
                setValue("script_ar", data.data.script_ar ?? "");
                setValue("firstSection", data.data.firstSection);
                setValue("firstSection.items", data.data.firstSection.items);
                setValue("secondSection", data.data.secondSection);
                setValue("secondSection.items", data.data.secondSection.items);
                setValue("thirdSection", data.data.thirdSection);
                setValue("thirdSection.items", data.data.thirdSection.items);
                setValue("fourthSection", data.data.fourthSection);
                setValue("fourthSection.items", data.data.fourthSection.items);
            } else {
                const data = await response.json();
                alert(data.message);
            }
        } catch {
        }
    };

    useEffect(() => {
        fetchSustainabilityData();
    }, []);

    return (
        <form id={LANG_TAB_FORM_ID} className={langTabs ? "grid grid-cols-1 gap-10" : "grid grid-cols-2 gap-10"} onSubmit={handleSubmit(handleAddCommunity, showErrors)}>
            {/*English Version */}
            <div className={langColumn("en", "flex flex-col gap-5")}>
                <AdminItemContainer>
                    <Label className="" main>
                        Banner
                    </Label>
                    <div className="p-5 rounded-md grid grid-cols-2 gap-5">
                        <div className="flex gap-1 flex-col">
                            <Label>Banner Image</Label>
                            <Controller
                                name="banner"
                                rules={{ required: "Banner is required" }}
                                control={control}
                                render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />}
                            />
                            <FormError error={errors.banner?.message} />
                        </div>
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Page Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Page Title"
                                    {...register("pageTitle", { required: "Page title is required" })}
                                />
                                <FormError error={errors.pageTitle?.message} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Alt Tag</Label>
                                <Input
                                    type="text"
                                    placeholder="Alt Tag"
                                    {...register("bannerAlt", { required: "Alt tag is required" })}
                                />
                                <FormError error={errors.bannerAlt?.message} />
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>First Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    {...register("firstSection.title", {
                                        required: "Title is required",
                                    })}
                                />
                                <FormError error={errors.firstSection?.title?.message} />
                            </div>
                            <div>
                                <Label className="text-sm font-bold">Description</Label>
                                <Controller
                                    name="firstSection.description"
                                    control={control}
                                    rules={{ required: "Description is required" }}
                                    render={({ field }) => {
                                        return <Textarea value={field.value} onChange={field.onChange} />;
                                    }}
                                />
                                <FormError error={errors.firstSection?.description?.message} />
                            </div>
                        </div>
                        {/* collage images (shared by both languages), in the website's left-to-right order */}
                        <div className="flex flex-col gap-2 border-t border-slate-200 pt-4 mt-2">
                            <Label className="font-bold">Image Layout</Label>
                            <p className="text-sm text-slate-500">
                                Laid out like the website: click a zone to add or remove its images (each zone rotates through
                                its images). Shared by both languages, saved with Submit.
                            </p>
                            <CollageZones
                                control={control}
                                labels={
                                    Object.fromEntries(
                                        Object.entries(FIRST_SECTION_ZONES).map(([key, zone]) => [key, zone.label])
                                    ) as Record<FirstSectionZoneKey, string>
                                }
                            />
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>Second Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="grid grid-cols-1 gap-2">
                                <div className="flex flex-col gap-1">
                                    <Label className="font-bold">Title</Label>
                                    <Input
                                        type="text"
                                        placeholder="Title"
                                        {...register("secondSection.title", {
                                            required: "Title is required",
                                        })}
                                    />
                                    <FormError error={errors.secondSection?.title?.message} />
                                </div>
                                <div>
                                    <Label className="font-bold">Items</Label>
                                    <div className="mt-1 grid grid-cols-1 gap-4 xl:grid-cols-2">
                                        {secondSectionItems.map((field, index) => (
                                            <div key={field.id} className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3">
                                                <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Focus Area {index + 1}</span>
                                                <div className="absolute top-3 right-3">
                                                    <RiDeleteBinLine
                                                        onClick={() => secondSectionRemove(index)}
                                                        className="cursor-pointer text-red-600"
                                                    />
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Title</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="title"
                                                            {...register(`secondSection.items.${index}.title`)}
                                                        />
                                                        <FormError
                                                            error={errors.secondSection?.items?.[index]?.title?.message}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Description</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Description"
                                                            {...register(`secondSection.items.${index}.description`, {
                                                                required: "Description is required",
                                                            })}
                                                        />
                                                        <FormError
                                                            error={
                                                                errors.secondSection?.items?.[index]?.description?.message
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Icon</Label>
                                                    <Controller
                                                        name={`secondSection.items.${index}.icon`}
                                                        control={control}
                                                        rules={{ required: "Icon is required" }}
                                                        render={({ field }) => (
                                                            <ImageUploader isLogo value={field.value} onChange={field.onChange} />
                                                        )}
                                                    />
                                                    {errors.secondSection?.items?.[index]?.icon && (
                                                        <p className="text-red-500">
                                                            {errors.secondSection?.items?.[index]?.icon?.message}
                                                        </p>
                                                    )}
                                                    <Label className="font-bold">Icon Alt Tag</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Alt Tag"
                                                        {...register(`secondSection.items.${index}.iconAlt`)}
                                                    />
                                                    {errors.secondSection?.items?.[index]?.iconAlt && (
                                                        <p className="text-red-500">
                                                            {errors.secondSection?.items?.[index]?.iconAlt?.message}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Image</Label>
                                                    <Controller
                                                        name={`secondSection.items.${index}.image`}
                                                        control={control}
                                                        rules={{ required: "Image is required" }}
                                                        render={({ field }) => (
                                                            <ImageUploader value={field.value} onChange={field.onChange} />
                                                        )}
                                                    />
                                                    <FormError
                                                        error={errors.secondSection?.items?.[index]?.image?.message}
                                                    />
                                                    <Label className="font-bold">Image Alt Tag</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Alt Tag"
                                                        {...register(`secondSection.items.${index}.imageAlt`)}
                                                    />
                                                    <FormError
                                                        error={errors.secondSection?.items?.[index]?.imageAlt?.message}
                                                    />
                                                </div>
                                            </div>
                                        ))}

                                        <div className="col-span-full flex justify-end">
                                            <Button
                                                type="button"
                                                className=""
                                                addItem
                                                onClick={() =>
                                                    secondSectionAppend({
                                                        title: "",
                                                        title_ar: "",
                                                        description: "",
                                                        description_ar: "",
                                                        image: "",
                                                        imageAlt: "",
                                                        imageAlt_ar: "",
                                                        icon: "",
                                                        iconAlt: "",
                                                        iconAlt_ar: "",
                                                    })
                                                }
                                            >
                                                Add Item
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>Third Section</Label>

                    <div className="p-5 rounded-md flex flex-col gap-5">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-2">
                                <Label className="font-bold">Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    {...register(`thirdSection.title`, {
                                        required: "Value is required",
                                    })}
                                />
                                <FormError error={errors.thirdSection?.title?.message} />
                            </div>
                        </div>

                        <Label>Items</Label>
                        <div className="mt-1 grid grid-cols-1 gap-4 xl:grid-cols-2">
                            {thirdSectionItems.map((field, index) => (
                                <div
                                    key={field.id}
                                    className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3"
                                >
                                    <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Program {index + 1}</span>
                                    <div className="absolute top-3 right-3">
                                        <RiDeleteBinLine
                                            onClick={() => thirdSectionRemove(index)}
                                            className="cursor-pointer text-red-600"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex flex-col gap-2">
                                            <Label className="pl-3 font-bold">Title</Label>
                                            <Input
                                                type="text"
                                                placeholder="Title"
                                                {...register(`thirdSection.items.${index}.title`)}
                                            />
                                            <FormError error={errors.thirdSection?.items?.[index]?.title?.message} />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex flex-col gap-2">
                                            <Label className="pl-3 font-bold">Description</Label>
                                            <Controller
                                                name={`thirdSection.items.${index}.description`}
                                                control={control}
                                                render={({ field }) => (
                                                    <Textarea value={field.value} onChange={field.onChange} />
                                                )}
                                            />
                                            <FormError error={errors.thirdSection?.items?.[index]?.description?.message} />
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <Label className="font-bold">Image</Label>
                                        <Controller
                                            name={`thirdSection.items.${index}.image`}
                                            control={control}
                                            rules={{ required: "Image is required" }}
                                            render={({ field }) => (
                                                <ImageUploader value={field.value} onChange={field.onChange} />
                                            )}
                                        />
                                        <FormError error={errors.thirdSection?.items?.[index]?.image?.message} />
                                        <Label className="font-bold">Image Alt Tag</Label>
                                        <Input
                                            type="text"
                                            placeholder="Alt Tag"
                                            {...register(`thirdSection.items.${index}.imageAlt`)}
                                        />
                                        <FormError error={errors.thirdSection?.items?.[index]?.imageAlt?.message} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-end mt-2">
                            <Button
                                type="button"
                                addItem
                                onClick={() =>
                                    thirdSectionAppend({
                                        title: "",
                                        title_ar: "",
                                        description: "",
                                        description_ar: "",
                                        image: "",
                                        imageAlt: "",
                                        imageAlt_ar: "",
                                    })
                                }
                            >
                                Add Item
                            </Button>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>Fourth Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    {...register("fourthSection.title", {
                                        required: "Title is required",
                                    })}
                                />
                                <FormError error={errors.fourthSection?.title?.message} />
                            </div>
                        </div>

                        <div>
                            <Label className="font-bold">Items</Label>
                            <div className="mt-1 grid grid-cols-1 gap-4 xl:grid-cols-2">
                                {fourthSectionItems.map((field, index) => (
                                    <div key={field.id} className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10">
                                        <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Item {index + 1}</span>
                                        <div className="absolute top-3 right-3">
                                            <RiDeleteBinLine
                                                onClick={() => fourthSectionRemove(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-4 w-full">
                                            {/* Title & Date — 2 columns */}
                                            <div className="grid grid-cols-2 gap-4 w-full">
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Title</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Title"
                                                        {...register(`fourthSection.items.${index}.title`, {
                                                            required: "Title is required",
                                                        })}
                                                    />
                                                    <FormError
                                                        error={errors.fourthSection?.items?.[index]?.title?.message}
                                                    />
                                                </div>

                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Date</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Date"
                                                        {...register(`fourthSection.items.${index}.date`)}
                                                    />
                                                    <FormError
                                                        error={errors.fourthSection?.items?.[index]?.date?.message}
                                                    />
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Description</Label>
                                                <Controller
                                                    name={`fourthSection.items.${index}.description`}
                                                    control={control}
                                                    render={({ field }) => (
                                                        <Textarea value={field.value ?? ""} onChange={field.onChange} />
                                                    )}
                                                />
                                                <FormError
                                                    error={errors.fourthSection?.items?.[index]?.description?.message}
                                                />
                                            </div>

                                            {/* Image */}
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Image</Label>
                                                <Controller
                                                    name={`fourthSection.items.${index}.image`}
                                                    control={control}
                                                    rules={{ required: "Image is required" }}
                                                    render={({ field }) => (
                                                        <ImageUploader value={field.value} onChange={field.onChange} />
                                                    )}
                                                />
                                                <FormError error={errors.fourthSection?.items?.[index]?.image?.message} />
                                            </div>

                                            {/* Image Alt */}
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Image Alt Tag</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Alt Tag"
                                                    {...register(`fourthSection.items.${index}.imageAlt`, {
                                                        required: "Alt tag is required",
                                                    })}
                                                />
                                                <FormError
                                                    error={errors.fourthSection?.items?.[index]?.imageAlt?.message}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-end mt-2">
                                <Button
                                    type="button"
                                    addItem
                                    onClick={() =>
                                        fourthSectionAppend({
                                            title: "",
                                            title_ar: "",
                                            description: "",
                                            description_ar: "",
                                            date: "",
                                            image: "",
                                            imageAlt: "",
                                            imageAlt_ar: "",
                                        })
                                    }
                                >
                                    Add Item
                                </Button>
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>SEO</Label>
                    <div className="flex flex-col gap-2 p-5">
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Title</Label>
                            <Input type="text" placeholder="" {...register("metaTitle")} />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Description</Label>
                            <Input type="text" placeholder="" {...register("metaDescription")} />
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
            <div className={langColumn("ar", "flex flex-col gap-5")}>
                <AdminItemContainer>
                    <Label className="" main>
                        Banner
                    </Label>
                    <div className="p-5 rounded-md grid grid-cols-2 gap-5">
                        <div className="flex gap-1 flex-col">
                            <Label>Banner Image</Label>
                            <Controller
                                name="banner"
                                rules={{ required: "Banner is required" }}
                                control={control}
                                render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />}
                            />
                            <FormError error={errors.banner?.message} />
                        </div>
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Page Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Page Title"
                                    {...register("pageTitle_ar")}
                                />
                                <FormError error={errors.pageTitle_ar?.message} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Alt Tag</Label>
                                <Input
                                    type="text"
                                    placeholder="Alt Tag"
                                    {...register("bannerAlt_ar")}
                                />
                                <FormError error={errors.bannerAlt_ar?.message} />
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>First Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    {...register("firstSection.title_ar")}
                                />
                                <FormError error={errors.firstSection?.title_ar?.message} />
                            </div>
                            <div>
                                <Label className="text-sm font-bold">Description</Label>
                                <Controller
                                    name="firstSection.description_ar"
                                    control={control}
                                    render={({ field }) => {
                                        return <Textarea value={field.value} onChange={field.onChange} />;
                                    }}
                                />
                                <FormError error={errors.firstSection?.description_ar?.message} />
                            </div>
                        </div>
                        <p className="text-sm text-slate-500">
                            The image layout (shared by both languages) is edited in the English column.
                        </p>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>Second Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="grid grid-cols-1 gap-2">
                                <div className="flex flex-col gap-1">
                                    <Label className="font-bold">Title</Label>
                                    <Input
                                        type="text"
                                        placeholder="Title"
                                        {...register("secondSection.title_ar")}
                                    />
                                    <FormError error={errors.secondSection?.title_ar?.message} />
                                </div>
                                <div>
                                    <Label className="font-bold">Items</Label>
                                    <div className="mt-1 grid grid-cols-1 gap-4 xl:grid-cols-2">
                                        {secondSectionItems.map((field, index) => (
                                            <div key={field.id} className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3">
                                                <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Focus Area {index + 1}</span>
                                                <div className="absolute top-3 right-3">
                                                    <RiDeleteBinLine
                                                        onClick={() => secondSectionRemove(index)}
                                                        className="cursor-pointer text-red-600"
                                                    />
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Title</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="title"
                                                            {...register(`secondSection.items.${index}.title_ar`)}
                                                        />
                                                        <FormError
                                                            error={errors.secondSection?.items?.[index]?.title_ar?.message}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Description</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Description"
                                                            {...register(`secondSection.items.${index}.description_ar`)}
                                                        />
                                                        <FormError
                                                            error={
                                                                errors.secondSection?.items?.[index]?.description_ar?.message
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Icon</Label>
                                                    <Controller
                                                        name={`secondSection.items.${index}.icon`}
                                                        control={control}
                                                        rules={{ required: "Icon is required" }}
                                                        render={({ field }) => (
                                                            <ImageUploader isLogo value={field.value} onChange={field.onChange} />
                                                        )}
                                                    />
                                                    <FormError error={errors.secondSection?.items?.[index]?.icon?.message} />

                                                    <Label className="font-bold">Icon Alt Tag</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Alt Tag"
                                                        {...register(`secondSection.items.${index}.iconAlt_ar`)}
                                                    />
                                                    <FormError error={errors.secondSection?.items?.[index]?.iconAlt_ar?.message} />
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Image</Label>
                                                    <Controller
                                                        name={`secondSection.items.${index}.image`}
                                                        control={control}
                                                        rules={{ required: "Image is required" }}
                                                        render={({ field }) => (
                                                            <ImageUploader value={field.value} onChange={field.onChange} />
                                                        )}
                                                    />
                                                    <FormError
                                                        error={errors.secondSection?.items?.[index]?.image?.message}
                                                    />
                                                    <Label className="font-bold">Image Alt Tag</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Alt Tag"
                                                        {...register(`secondSection.items.${index}.imageAlt_ar`)}
                                                    />
                                                    <FormError
                                                        error={errors.secondSection?.items?.[index]?.imageAlt_ar?.message}
                                                    />
                                                </div>
                                            </div>
                                        ))}

                                        <div className="col-span-full flex justify-end">
                                            <Button
                                                type="button"
                                                className=""
                                                addItem
                                                onClick={() =>
                                                    secondSectionAppend({
                                                        title: "",
                                                        title_ar: "",
                                                        description: "",
                                                        description_ar: "",
                                                        image: "",
                                                        imageAlt: "",
                                                        imageAlt_ar: "",
                                                        icon: "",
                                                        iconAlt: "",
                                                        iconAlt_ar: "",
                                                    })
                                                }
                                            >
                                                Add Item
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>Third Section</Label>

                    <div className="p-5 rounded-md flex flex-col gap-5">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-2">
                                <Label className="font-bold">Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    {...register(`thirdSection.title_ar`)}
                                />
                                <FormError error={errors.thirdSection?.title_ar?.message} />
                            </div>
                        </div>

                        <Label>Items</Label>
                        <div className="mt-1 grid grid-cols-1 gap-4 xl:grid-cols-2">
                            {thirdSectionItems.map((field, index) => (
                                <div
                                    key={field.id}
                                    className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3"
                                >
                                    <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Program {index + 1}</span>
                                    <div className="absolute top-3 right-3">
                                        <RiDeleteBinLine
                                            onClick={() => thirdSectionRemove(index)}
                                            className="cursor-pointer text-red-600"
                                        />
                                    </div>

                                    <div>
                                        <div className="flex flex-col gap-2">
                                            <Label className="pl-3 font-bold">Title</Label>
                                            <Input
                                                type="text"
                                                placeholder="Title"
                                                {...register(`thirdSection.items.${index}.title_ar`)}
                                            />
                                            <FormError error={errors.thirdSection?.items?.[index]?.title_ar?.message} />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex flex-col gap-2">
                                            <Label className="pl-3 font-bold">Description</Label>
                                            <Controller
                                                name={`thirdSection.items.${index}.description_ar`}
                                                control={control}
                                                render={({ field }) => (
                                                    <Textarea value={field.value} onChange={field.onChange} />
                                                )}
                                            />
                                            <FormError error={errors.thirdSection?.items?.[index]?.description_ar?.message} />
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <Label className="font-bold">Image</Label>
                                        <Controller
                                            name={`thirdSection.items.${index}.image`}
                                            control={control}
                                            rules={{ required: "Image is required" }}
                                            render={({ field }) => (
                                                <ImageUploader value={field.value} onChange={field.onChange} />
                                            )}
                                        />
                                        <FormError error={errors.thirdSection?.items?.[index]?.image?.message} />
                                        <Label className="font-bold">Image Alt Tag</Label>
                                        <Input
                                            type="text"
                                            placeholder="Alt Tag"
                                            {...register(`thirdSection.items.${index}.imageAlt_ar`)}
                                        />
                                        <FormError error={errors.thirdSection?.items?.[index]?.imageAlt_ar?.message} />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-end mt-2">
                            <Button
                                type="button"
                                addItem
                                onClick={() =>
                                    thirdSectionAppend({
                                        title: "",
                                        title_ar: "",
                                        description: "",
                                        description_ar: "",
                                        image: "",
                                        imageAlt: "",
                                        imageAlt_ar: "",
                                    })
                                }
                            >
                                Add Item
                            </Button>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>Fourth Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    {...register("fourthSection.title_ar")}
                                />
                                <FormError error={errors.fourthSection?.title_ar?.message} />
                            </div>
                        </div>

                        <div>
                            <Label className="font-bold">Items</Label>
                            <div className="mt-1 grid grid-cols-1 gap-4 xl:grid-cols-2">
                                {fourthSectionItems.map((field, index) => (
                                    <div key={field.id} className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10">
                                        <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Item {index + 1}</span>
                                        <div className="absolute top-3 right-3">
                                            <RiDeleteBinLine
                                                onClick={() => fourthSectionRemove(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-4 w-full">
                                            {/* Title & Date — 2 columns */}
                                            <div className="grid grid-cols-2 gap-4 w-full">
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Title</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Title"
                                                        {...register(`fourthSection.items.${index}.title_ar`)}
                                                    />
                                                    <FormError
                                                        error={errors.fourthSection?.items?.[index]?.title_ar?.message}
                                                    />
                                                </div>

                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Date</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Date"
                                                        {...register(`fourthSection.items.${index}.date`)}
                                                    />
                                                    <FormError
                                                        error={errors.fourthSection?.items?.[index]?.date?.message}
                                                    />
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Description</Label>
                                                <Controller
                                                    name={`fourthSection.items.${index}.description_ar`}
                                                    control={control}
                                                    render={({ field }) => (
                                                        <Textarea value={field.value ?? ""} onChange={field.onChange} />
                                                    )}
                                                />
                                                <FormError
                                                    error={errors.fourthSection?.items?.[index]?.description_ar?.message}
                                                />
                                            </div>

                                            {/* Image */}
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Image</Label>
                                                <Controller
                                                    name={`fourthSection.items.${index}.image`}
                                                    control={control}
                                                    rules={{ required: "Image is required" }}
                                                    render={({ field }) => (
                                                        <ImageUploader value={field.value} onChange={field.onChange} />
                                                    )}
                                                />
                                                <FormError error={errors.fourthSection?.items?.[index]?.image?.message} />
                                            </div>

                                            {/* Image Alt */}
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Image Alt Tag</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Alt Tag"
                                                    {...register(`fourthSection.items.${index}.imageAlt_ar`)}
                                                />
                                                <FormError
                                                    error={errors.fourthSection?.items?.[index]?.imageAlt_ar?.message}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-end mt-2">
                                <Button
                                    type="button"
                                    addItem
                                    onClick={() =>
                                        fourthSectionAppend({
                                            title: "",
                                            title_ar: "",
                                            description: "",
                                            description_ar: "",
                                            date: "",
                                            image: "",
                                            imageAlt: "",
                                            imageAlt_ar: "",
                                        })
                                    }
                                >
                                    Add Item
                                </Button>
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>SEO</Label>
                    <div className="flex flex-col gap-2 p-5">
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Title</Label>
                            <Input type="text" placeholder="" {...register("metaTitle_ar")} />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Description</Label>
                            <Input type="text" placeholder="" {...register("metaDescription_ar")} />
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
            <div className={langTabs ? "hidden" : "flex col-span-2"}>
                <Button type="submit" className="cursor-pointer text-white text-[16px] w-full text-center">
                    Submit
                </Button>
            </div>
        </form>
    );
};

export default CommunityPage;
