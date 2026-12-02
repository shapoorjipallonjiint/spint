"use client";

import { useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { LANG_TAB_FORM_ID, useAdminLangTab } from "@/contexts/adminLangTab";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/ui/image-uploader";
import { VideoUploader } from "@/components/ui/video-uploader";
import { RiDeleteBinLine } from "react-icons/ri";
import { Textarea } from "@/components/ui/textarea";
import AdminItemContainer from "@/app/components/common/AdminItemContainer";
import { FormError } from "@/app/components/common/FormError";
import { toast } from "sonner";
import TinyEditor from "@/app/components/TinyMce/TinyEditor";

interface CareerFormProps {
    metaTitle: string;
    metaTitle_ar?: string;

    metaDescription: string;
    metaDescription_ar?: string;
    script?: string;
    script_ar?: string;

    banner: string;
    bannerAlt?: string;
    bannerAlt_ar?: string;

    pageTitle: string;
    pageTitle_ar?: string;

    firstSection: {
        title: string;
        title_ar?: string;

        description: string;
        description_ar?: string;

        button: {
            text: string;
            text_ar?: string;
            link: string;
            link_ar: string;
        };

        items: {
            image?: string;
            imageAlt?: string;
            imageAlt_ar?: string;
        }[];
    };

    secondSection: {
        title: string;
        title_ar?: string;

        description: string;
        description_ar?: string;

        items: {
            key: string;
            key_ar?: string;
            value: string;
            value_ar?: string;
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

        description: string;
        description_ar?: string;

        image: string;
        imageAlt?: string;
        imageAlt_ar?: string;
    };

    fifthSection: {
        title: string;
        title_ar?: string;
        description: string;
        description_ar?: string;
        items: {
            country: string;
            country_ar: string;
            image: string;
            imageAlt: string;
            imageAlt_ar: string;
        }[];
    };

    sixthSection: {
        title: string;
        title_ar?: string;

        description: string;
        description_ar?: string;

        image: string;
        imageAlt: string;
        imageAlt_ar?: string;

        button: {
            text: string;
            text_ar?: string;
            btnLink: string;
            btnLink_ar: string;
        };
    };
}

const SustainabilityPage = () => {
    const {
        register,
        handleSubmit,
        setValue,
        control,
        formState: { errors },
    } = useForm<CareerFormProps>();

    // English / Arabic tabs in the top bar (contexts/adminLangTab). The inactive column stays laid out but invisible and
    // collapsed to 0 height (not display:none): TinyMCE builds its iframe on mount and can come up blank inside a
    // display:none parent. Both columns stay mounted, so switching never loses typing; one Submit saves both.
    const { enabled: langTabs, lang, showErrors } = useAdminLangTab();
    const langColumn = (column: "en" | "ar", base: string) =>
        langTabs && lang !== column
            ? `${base} invisible absolute inset-x-0 top-0 h-0 overflow-hidden pointer-events-none`
            : base;

    const {
        fields: firstSectionItems,
        append: firstSectionAppend,
        remove: firstSectionRemove,
    } = useFieldArray({
        control,
        name: "firstSection.items",
    });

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
        fields: fifthSectionItems,
        append: fifthSectionItemsAppend,
        remove: fifthSectionRemove,
    } = useFieldArray({
        control,
        name: "fifthSection.items",
    });

    const handleAddCareers = async (data: CareerFormProps) => {
        try {
            const response = await fetch(`/api/admin/careers`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });
            if (response.ok) {
                const data = await response.json();
                toast.success(data.message);
                // router.push("/4dm1n-5p1nt/commitment");
            }
        } catch {
            toast.error("Failed to save careers data");
        }
    };

    const fetchCareerMainPageData = async () => {
        try {
            const response = await fetch(`/api/admin/careers`);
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
                setValue("fifthSection", data.data.fifthSection);
                setValue("fifthSection.items", data.data.fifthSection.items);
                setValue("sixthSection", data.data.sixthSection);
            } else {
                const data = await response.json();
                toast.error(data.message);
            }
        } catch {
            toast.error("Failed to fetch careers data");
        }
    };

    useEffect(() => {
        fetchCareerMainPageData();
    }, []);

    return (
        <form id={LANG_TAB_FORM_ID} className={langTabs ? "relative grid grid-cols-1 gap-10" : "grid grid-cols-2 gap-10"} onSubmit={handleSubmit(handleAddCareers, showErrors)}>
            {/*English Version */}
            <div className={langColumn("en", "flex flex-col gap-5")}>
                <AdminItemContainer>
                    <Label className="" main>
                        Banner
                    </Label>
                    <div className="p-5 rounded-md grid grid-cols-2 gap-5">
                        <div>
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
                                <Label className="font-bold">Alt Tag</Label>
                                <Input type="text" placeholder="Alt Tag" {...register("bannerAlt")} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Page Title</Label>
                                <Input type="text" placeholder="Page Title" {...register("pageTitle")} />
                                <FormError error={errors?.pageTitle?.message} />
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
                            <div className="flex w-full gap-2">
                                <div className="w-1/2">
                                    <Label className="text-sm font-bold">Button Text</Label>
                                    <Input
                                        type="text"
                                        placeholder="Button Text"
                                        {...register("firstSection.button.text", {
                                            required: "Button text is required",
                                        })}
                                    />
                                    <FormError error={errors.firstSection?.button?.text?.message} />
                                </div>
                            </div>
                            <div>
                                <Label className="text-sm font-bold">Images</Label>
                                <div className="mt-1 grid grid-cols-2 gap-4 xl:grid-cols-4">
                                    {firstSectionItems.map((field, index) => (
                                        <div key={field.id} className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 flex flex-col gap-3">
                                            <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Image {index + 1}</span>
                                            <div className="absolute top-3 right-3">
                                                <RiDeleteBinLine
                                                    onClick={() => firstSectionRemove(index)}
                                                    className="cursor-pointer text-red-600"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Images</Label>
                                                <Controller
                                                    name={`firstSection.items.${index}.image`}
                                                    control={control}
                                                    rules={{ required: "Image is required" }}
                                                    render={({ field }) => (
                                                        <ImageUploader value={field.value} onChange={field.onChange} />
                                                    )}
                                                />
                                                <FormError error={errors.firstSection?.items?.[index]?.image?.message} />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Image Alt Tag</Label>
                                                <Input type="text" placeholder="Alt Tag" {...register(`firstSection.items.${index}.imageAlt`)} />
                                            </div>
                                        </div>
                                    ))}

                                    <div className="col-span-full flex justify-end">
                                        <Button
                                            type="button"
                                            className=""
                                            addItem
                                            onClick={() =>
                                                firstSectionAppend({
                                                    image: "",
                                                })
                                            }
                                        >
                                            Add Image
                                        </Button>
                                    </div>
                                </div>
                            </div>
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
                                    <Label className="text-sm font-bold">Description</Label>
                                    <Controller
                                        name="secondSection.description"
                                        control={control}
                                        rules={{ required: "Description is required" }}
                                        render={({ field }) => {
                                            return <Textarea value={field.value} onChange={field.onChange} />;
                                        }}
                                    />
                                    <FormError error={errors.secondSection?.description?.message} />
                                </div>
                                <div>
                                    <Label className="font-bold">Items</Label>
                                    <div className="mt-1 grid grid-cols-2 gap-4 xl:grid-cols-4">
                                        {secondSectionItems.map((field, index) => (
                                            <div key={field.id} className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 flex flex-col gap-3">
                                                <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Stat {index + 1}</span>
                                                <div className="absolute top-3 right-3">
                                                    <RiDeleteBinLine
                                                        onClick={() => secondSectionRemove(index)}
                                                        className="cursor-pointer text-red-600"
                                                    />
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Key</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Key"
                                                            {...register(`secondSection.items.${index}.key`, {
                                                                required: "Key is required",
                                                            })}
                                                        />
                                                        <FormError
                                                            error={errors.secondSection?.items?.[index]?.key?.message}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Value</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Value"
                                                            {...register(`secondSection.items.${index}.value`, {
                                                                required: "Value is required",
                                                            })}
                                                        />
                                                        <FormError
                                                            error={errors.secondSection?.items?.[index]?.value?.message}
                                                        />
                                                    </div>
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
                                                        key: "",
                                                        key_ar: "",
                                                        value: "",
                                                        value_ar: "",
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
                                    <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Item {index + 1}</span>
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
                                            <Textarea
                                                placeholder="Description"
                                                {...register(`thirdSection.items.${index}.description`)}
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
                        <div className="flex flex-col gap-1">
                            <Label className="font-bold">Description</Label>
                            {/* <Textarea
                                placeholder="Description"
                                {...register("fourthSection.description", {
                                    required: "Description is required",
                                })}
                            /> */}
                            <Controller
                                name="fourthSection.description"
                                control={control}
                                rules={{ required: "Description is required" }}
                                render={({ field }) => {
                                    return <TinyEditor setNewsContent={field.onChange} newsContent={field.value} />;
                                }}
                            />

                            <FormError error={errors.fourthSection?.description?.message} />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Image</Label>
                            <Controller
                                name={`fourthSection.image`}
                                control={control}
                                rules={{ required: "Image is required" }}
                                render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />}
                            />
                            <FormError error={errors.fourthSection?.image?.message} />
                            <Label className="font-bold">Image Alt Tag</Label>
                            <Input type="text" placeholder="Alt Tag" {...register(`fourthSection.imageAlt`)} />
                            <FormError error={errors.fourthSection?.imageAlt?.message} />
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>Fifth Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    {...register("fifthSection.title", {
                                        required: "Title is required",
                                    })}
                                />
                                <FormError error={errors.fifthSection?.title?.message} />
                            </div>
                        </div>
                        <div>
                            <Label className="font-bold">Items</Label>
                            <div className="mt-1 grid grid-cols-2 gap-4 xl:grid-cols-4">
                                {fifthSectionItems.map((field, index) => (
                                    <div
                                        key={field.id}
                                        className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 flex flex-col gap-3"
                                    >
                                        <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Country {index + 1}</span>
                                        <div className="absolute top-3 right-3">
                                            <RiDeleteBinLine
                                                onClick={() => fifthSectionRemove(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Country</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Country"
                                                    {...register(`fifthSection.items.${index}.country`, {
                                                        required: "Name is required",
                                                    })}
                                                />
                                                <FormError error={errors.fifthSection?.items?.[index]?.country?.message} />
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Image</Label>
                                                <Controller
                                                    name={`fifthSection.items.${index}.image`}
                                                    control={control}
                                                    rules={{ required: "Image is required" }}
                                                    render={({ field }) => (
                                                        <ImageUploader value={field.value} onChange={field.onChange} />
                                                    )}
                                                />
                                                <FormError error={errors.fifthSection?.items?.[index]?.image?.message} />
                                                <Label className="font-bold">Alt Tag</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Alt Tag"
                                                    {...register(`fifthSection.items.${index}.imageAlt`)}
                                                />
                                                <FormError error={errors.fifthSection?.items?.[index]?.imageAlt?.message} />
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
                                        fifthSectionItemsAppend({
                                            country: "",
                                            country_ar: "",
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
                    <Label main>Sixth Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-1">
                            <Label className="font-bold">Title</Label>
                            <Input
                                type="text"
                                placeholder="Title"
                                {...register("sixthSection.title", {
                                    required: "Title is required",
                                })}
                            />
                            <FormError error={errors.sixthSection?.title?.message} />
                        </div>
                        <div className="flex flex-col gap-1">
                            <Label className="font-bold">Description</Label>
                            <Textarea
                                placeholder="Description"
                                {...register("sixthSection.description", {
                                    required: "Description is required",
                                })}
                            />
                            <FormError error={errors.sixthSection?.description?.message} />
                        </div>
                        <div className="flex w-full gap-2">
                            <div className="w-1/2">
                                <Label className="text-sm font-bold">Button Text</Label>
                                <Input type="text" placeholder="Button Text" {...register("sixthSection.button.text")} />
                            </div>
                            <div className="w-1/2">
                                <Label className="text-sm font-bold">Button Link</Label>
                                <Input type="text" placeholder="Button Link" {...register("sixthSection.button.btnLink")} />
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Image</Label>
                            <Controller
                                name={`sixthSection.image`}
                                control={control}
                                rules={{ required: "Image is required" }}
                                render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />}
                            />
                            <FormError error={errors.sixthSection?.image?.message} />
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
                        <div>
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
                                <Label className="font-bold">Alt Tag</Label>
                                <Input type="text" placeholder="Alt Tag" {...register("bannerAlt_ar")} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Page Title</Label>
                                <Input type="text" placeholder="Page Title" {...register("pageTitle_ar")} />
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
                                <Input type="text" placeholder="Title" {...register("firstSection.title_ar")} />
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
                            </div>
                            <div className="flex w-full gap-2">
                                <div className="w-1/2">
                                    <Label className="text-sm font-bold">Button Text</Label>
                                    <Input
                                        type="text"
                                        placeholder="Button Text"
                                        {...register("firstSection.button.text_ar")}
                                    />
                                </div>
                            </div>
                            <div className="">
                                <Label className="text-sm font-bold">Images</Label>
                                <div className="mt-1 grid grid-cols-2 gap-4 xl:grid-cols-4">
                                    {firstSectionItems.map((field, index) => (
                                        <div key={field.id} className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 flex flex-col gap-3">
                                            <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Image {index + 1}</span>
                                            <div className="absolute top-3 right-3">
                                                <RiDeleteBinLine
                                                    onClick={() => firstSectionRemove(index)}
                                                    className="cursor-pointer text-red-600"
                                                />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Images</Label>
                                                <Controller
                                                    name={`firstSection.items.${index}.image`}
                                                    control={control}
                                                    rules={{ required: "Image is required" }}
                                                    render={({ field }) => (
                                                        <ImageUploader value={field.value} onChange={field.onChange} />
                                                    )}
                                                />
                                                <FormError error={errors.firstSection?.items?.[index]?.image?.message} />
                                            </div>
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Image Alt Tag</Label>
                                                <Input type="text" placeholder="Alt Tag" {...register(`firstSection.items.${index}.imageAlt_ar`)} />
                                            </div>
                                        </div>
                                    ))}

                                    <div className="col-span-full flex justify-end">
                                        <Button
                                            disabled
                                            type="button"
                                            className=""
                                            addItem
                                            onClick={() =>
                                                firstSectionAppend({
                                                    image: "",
                                                })
                                            }
                                        >
                                            Add Image
                                        </Button>
                                    </div>
                                </div>
                            </div>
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
                                    <Input type="text" placeholder="Title" {...register("secondSection.title_ar")} />
                                </div>
                                <div>
                                    <Label className="text-sm font-bold">Description</Label>
                                    <Controller
                                        name="secondSection.description_ar"
                                        control={control}
                                        render={({ field }) => {
                                            return <Textarea value={field.value} onChange={field.onChange} />;
                                        }}
                                    />
                                </div>
                                <div>
                                    <Label className="font-bold">Items</Label>
                                    <div className="mt-1 grid grid-cols-2 gap-4 xl:grid-cols-4">
                                        {secondSectionItems.map((field, index) => (
                                            <div key={field.id} className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 flex flex-col gap-3">
                                                <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Stat {index + 1}</span>
                                                <div className="absolute top-3 right-3">
                                                    <RiDeleteBinLine
                                                        onClick={() => secondSectionRemove(index)}
                                                        className="cursor-pointer text-red-600"
                                                    />
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Key</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Key"
                                                            {...register(`secondSection.items.${index}.key_ar`)}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Value</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Value"
                                                            {...register(`secondSection.items.${index}.value_ar`)}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}

                                        <div className="col-span-full flex justify-end">
                                            <Button
                                                type="button"
                                                disabled
                                                className=""
                                                addItem
                                                onClick={() =>
                                                    secondSectionAppend({
                                                        key: "",
                                                        key_ar: "",
                                                        value: "",
                                                        value_ar: "",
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
                                <Input type="text" placeholder="Title" {...register(`thirdSection.title_ar`)} />
                            </div>
                        </div>
                        <Label>Items</Label>
                        <div className="mt-1 grid grid-cols-1 gap-4 xl:grid-cols-2">
                            {thirdSectionItems.map((field, index) => (
                                <div
                                    key={field.id}
                                    className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3"
                                >
                                    <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Item {index + 1}</span>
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
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex flex-col gap-2">
                                            <Label className="pl-3 font-bold">Description</Label>
                                            <Textarea
                                                placeholder="Description"
                                                {...register(`thirdSection.items.${index}.description_ar`)}
                                            />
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
                                        <Label className="font-bold">Image Alt Tag</Label>
                                        <Input
                                            type="text"
                                            placeholder="Alt Tag"
                                            {...register(`thirdSection.items.${index}.imageAlt_ar`)}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-end mt-2">
                            <Button
                                type="button"
                                disabled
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
                        <div className="flex flex-col gap-1">
                            <Label className="font-bold">Title</Label>
                            <Input type="text" placeholder="Title" {...register("fourthSection.title_ar")} />
                        </div>
                        <div className="flex flex-col gap-1">
                            <Label className="font-bold">Description</Label>
                            <Controller
                                name="fourthSection.description_ar"
                                control={control}
                                render={({ field }) => {
                                    return <TinyEditor setNewsContent={field.onChange} newsContent={field.value} />;
                                }}
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Image</Label>
                            <Controller
                                name={`fourthSection.image`}
                                control={control}
                                rules={{ required: "Image is required" }}
                                render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />}
                            />
                            <FormError error={errors.fourthSection?.image?.message} />
                            <Label className="font-bold">Image Alt Tag</Label>
                            <Input type="text" placeholder="Alt Tag" {...register(`fourthSection.imageAlt_ar`)} />
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>Fifth Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Title</Label>
                                <Input type="text" placeholder="Title" {...register("fifthSection.title_ar")} />
                            </div>
                        </div>

                        <div>
                            <Label className="font-bold">Items</Label>
                            <div className="mt-1 grid grid-cols-2 gap-4 xl:grid-cols-4">
                                {fifthSectionItems.map((field, index) => (
                                    <div
                                        key={field.id}
                                        className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 flex flex-col gap-3"
                                    >
                                        <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Country {index + 1}</span>
                                        <div className="absolute top-3 right-3">
                                            <RiDeleteBinLine
                                                onClick={() => fifthSectionRemove(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Country</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Country"
                                                    {...register(`fifthSection.items.${index}.country_ar`)}
                                                />
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Image</Label>
                                                <Controller
                                                    name={`fifthSection.items.${index}.image`}
                                                    control={control}
                                                    rules={{ required: "Image is required" }}
                                                    render={({ field }) => (
                                                        <ImageUploader value={field.value} onChange={field.onChange} />
                                                    )}
                                                />
                                                <FormError error={errors.fifthSection?.items?.[index]?.image?.message} />
                                                <Label className="font-bold">Alt Tag</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Alt Tag"
                                                    {...register(`fifthSection.items.${index}.imageAlt_ar`)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-end mt-2">
                                <Button
                                    type="button"
                                    disabled
                                    addItem
                                    onClick={() =>
                                        fifthSectionItemsAppend({
                                            country: "",
                                            country_ar: "",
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
                    <Label main>Sixth Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-1">
                            <Label className="font-bold">Title</Label>
                            <Input type="text" placeholder="Title" {...register("sixthSection.title_ar")} />
                            <FormError error={errors.sixthSection?.title_ar?.message} />
                        </div>
                        <div className="flex flex-col gap-1">
                            <Label className="font-bold">Description</Label>
                            <Textarea placeholder="Description" {...register("sixthSection.description_ar")} />
                            <FormError error={errors.sixthSection?.description_ar?.message} />
                        </div>
                        <div className="flex w-full gap-2">
                            <div className="w-1/2">
                                <Label className="text-sm font-bold">Button Text</Label>
                                <Input type="text" placeholder="Button Text" {...register("sixthSection.button.text_ar")} />
                            </div>
                            <div className="w-1/2">
                                <Label className="text-sm font-bold">Button Link</Label>
                                <Input
                                    type="text"
                                    placeholder="Button Link"
                                    {...register("sixthSection.button.btnLink_ar")}
                                />
                            </div>
                        </div>
                        <div className="flex flex-col gap-2">
                            <Label className="font-bold">Image</Label>
                            <Controller
                                name={`sixthSection.image`}
                                control={control}
                                rules={{ required: "Image is required" }}
                                render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />}
                            />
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

            {/* Submit Btn */}
            {/* with the language tabs, Submit sits in the top bar */}
            <div className={langTabs ? "hidden" : "flex col-span-2"}>
                <Button type="submit" className="cursor-pointer text-white text-[16px] w-full text-center">
                    Submit
                </Button>
            </div>
        </form>
    );
};

export default SustainabilityPage;
