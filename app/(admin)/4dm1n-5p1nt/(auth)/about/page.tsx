"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import React, { useEffect, useState } from "react";

import { useForm, useFieldArray, Controller } from "react-hook-form";
import { LANG_TAB_FORM_ID, useAdminLangTab } from "@/contexts/adminLangTab";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/ui/image-uploader";
import { RiDeleteBinLine, RiArrowUpLine, RiArrowDownLine } from "react-icons/ri";
import { Textarea } from "@/components/ui/textarea";
const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });
import "react-quill-new/dist/quill.snow.css";
import dynamic from "next/dynamic";
import AdminItemContainer from "@/app/components/common/AdminItemContainer";
import { FormError } from "@/app/components/common/FormError";
import { closestCorners, DndContext, DragEndEvent } from "@dnd-kit/core";
import {
    SortableContext,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import CompanyCard from "./CompanyCard";

interface AboutFormProps {
    metaTitle: string;
    metaTitle_ar: string;
    metaDescription: string;
    metaDescription_ar: string;
    script?: string;
    script_ar?: string;
    banner: string;
    bannerAlt: string;
    bannerAlt_ar: string;
    pageTitle: string;
    pageTitle_ar: string;
    firstSection: {
        title: string;
        title_ar: string;
        description: string;
        description_ar: string;
        items: {
            number: string;
            number_ar: string;
            value: string;
            value_ar: string;
        }[];
    };
    secondSection: {
        title: string;
        title_ar: string;
        subTitle?: string;
        subTitle_ar?: string;
        description?: string;
        description_ar?: string;
        items?: {
            letter?: string;
            letter_ar?: string;
            title?: string;
            title_ar?: string;
            subTitle?: string;
            subTitle_ar?: string;
            description?: string;
            description_ar?: string;
        }[];
    };

    thirdSection: {
        title: string;
        title_ar: string;
        items: {
            title: string;
            title_ar: string;
            description: string;
            description_ar: string;
        }[];
    };
    fourthSection: {
        title: string;
        title_ar: string;
        items: {
            year: string;
            year_ar: string;
            description: string;
            description_ar: string;
            title: string;
            title_ar: string;
            images: {
                image: string;
                imageAlt: string;
                imageAlt_ar: string;
                title: string;
                title_ar: string;
                subtitle?: string;
                subtitle_ar?: string;
            }[]
        }[];
    };
    fifthSection: {
        title: string;
        title_ar: string;
        buttonText: string;
        buttonText_ar: string;
        buttonLink: string;
        buttonLink_ar: string;
    };
    // "Our Clients" logo slider
    clientsSection?: {
        title?: string;
        title_ar?: string;
        logos?: {
            logo: string;
            name?: string;
            name_ar?: string;
        }[];
    };
}

const AboutPage = () => {
    const {
        register,
        handleSubmit,
        setValue,
        control,
        watch,
        formState: { errors },
    } = useForm<AboutFormProps>();

    // English / Arabic tabs in the top bar (contexts/adminLangTab): one language column at a time; both stay
    // mounted (only hidden), so switching never loses typing and one Submit still saves both languages
    const { enabled: langTabs, lang, showErrors } = useAdminLangTab();
    const langColumn = (column: "en" | "ar", base: string) => `${base} ${langTabs && lang !== column ? "hidden" : ""}`;

    const [reorderMode, setReorderMode] = useState(false);
    // Fourth Section (Legacy): one tab per entry, named by its year. Every entry stays mounted (only hidden), so
    // nothing typed is lost and hidden entries are still validated and saved.
    const [legacyTab, setLegacyTab] = useState(0);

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
        fields: fourthSectionItems,
        append: fourthSectionAppend,
        remove: fourthSectionRemove,
        move
    } = useFieldArray({
        control,
        name: "fourthSection.items",
    });

    const {
        fields: clientLogos,
        append: clientLogoAppend,
        remove: clientLogoRemove,
        move: clientLogoMove,
    } = useFieldArray({
        control,
        name: "clientsSection.logos",
    });

    // "Our Clients" block for one language column; logos (order, add, delete) are shared by both columns
    const renderClientsSection = (lang: "en" | "ar") => {
        const ar = lang === "ar";
        return (
            <AdminItemContainer>
                <Label main>Our Clients Section</Label>
                <div className="p-5 flex flex-col gap-4">
                    <div className="flex flex-col gap-1">
                        <Label className="font-bold">Title</Label>
                        <Input type="text" placeholder="e.g. Our Clients" {...register(ar ? "clientsSection.title_ar" : "clientsSection.title")} />
                    </div>
                    <div>
                        <Label className="font-bold">Logos</Label>
                        <p className="text-xs text-black/60 mb-2">Shown in this order in the slider. The section is hidden on the website while there are no logos.</p>
                        <div className="mt-1 grid grid-cols-2 gap-4 xl:grid-cols-4">
                            {clientLogos.map((field, index) => (
                                <div key={field.id} className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Logo {index + 1}</span>
                                        <div className="flex items-center gap-3">
                                            <button type="button" title="Move up" disabled={index === 0} onClick={() => clientLogoMove(index, index - 1)} className="disabled:opacity-30 cursor-pointer">
                                                <RiArrowUpLine />
                                            </button>
                                            <button type="button" title="Move down" disabled={index === clientLogos.length - 1} onClick={() => clientLogoMove(index, index + 1)} className="disabled:opacity-30 cursor-pointer">
                                                <RiArrowDownLine />
                                            </button>
                                            <button
                                                type="button"
                                                title="Delete"
                                                onClick={() => {
                                                    if (window.confirm(`Delete logo ${index + 1}? (It is removed from the website after you click Submit.)`)) clientLogoRemove(index);
                                                }}
                                                className="text-red-600 cursor-pointer"
                                            >
                                                <RiDeleteBinLine />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <div className="flex flex-col gap-1">
                                            <Label className="font-bold">Logo</Label>
                                            <Controller
                                                name={`clientsSection.logos.${index}.logo`}
                                                control={control}
                                                rules={{ required: "Logo is required" }}
                                                render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} isLogo />}
                                            />
                                            <FormError error={errors.clientsSection?.logos?.[index]?.logo?.message} />
                                        </div>
                                        <div className="flex flex-col gap-1">
                                            <Label className="font-bold">Client Name (alt text)</Label>
                                            <Input
                                                type="text"
                                                placeholder="e.g. Emaar"
                                                {...register(ar ? `clientsSection.logos.${index}.name_ar` : `clientsSection.logos.${index}.name`)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <div className="col-span-full flex justify-end">
                                <Button type="button" addItem onClick={() => clientLogoAppend({ logo: "", name: "", name_ar: "" })}>
                                    Add Logo
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </AdminItemContainer>
        );
    };

    const handleAddAbout = async (data: AboutFormProps) => {
        try {
            const response = await fetch(`/api/admin/about`, {
                method: "PATCH",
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

    const fetchAboutData = async () => {
        try {
            const response = await fetch(`/api/admin/about`);
            if (response.ok) {
                const data = await response.json();
                setValue("banner", data.data.banner);
                setValue("bannerAlt", data.data.bannerAlt);
                setValue("pageTitle", data.data.pageTitle);
                // Arabic top-level fields: loaded too, otherwise a save would send them empty
                setValue("pageTitle_ar", data.data.pageTitle_ar);
                setValue("bannerAlt_ar", data.data.bannerAlt_ar);
                setValue("metaTitle", data.data.metaTitle);
                setValue("metaDescription", data.data.metaDescription);
                setValue("metaTitle_ar", data.data.metaTitle_ar ?? "");
                setValue("metaDescription_ar", data.data.metaDescription_ar ?? "");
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
                setValue("fifthSection", data.data.fifthSection);
                setValue("clientsSection", {
                    title: data.data.clientsSection?.title ?? "",
                    title_ar: data.data.clientsSection?.title_ar ?? "",
                    logos: data.data.clientsSection?.logos ?? [],
                });
                // the logos field array only refreshes when its own path is set (setting the parent object isn't enough)
                setValue("clientsSection.logos", data.data.clientsSection?.logos ?? []);
            } else {
                const data = await response.json();
                alert(data.message);
            }
        } catch {
        }
    };

    const handleAddImage = (index: number) => {
        const currentImages = watch(`fourthSection.items.${index}.images`) || [];
        setValue(`fourthSection.items.${index}.images`, [
            ...currentImages,
            {
                image: "",
                imageAlt: "",
                imageAlt_ar: "",
                title: "",
                title_ar: "",
                subtitle: "",
                subtitle_ar: "",
            },
        ]);
    };

    const handleRemoveImage = (index: number, fileIndex: number) => {
        const currentImages = watch(`fourthSection.items.${index}.images`) || [];
        setValue(
            `fourthSection.items.${index}.images`,
            currentImages.filter((_, i) => i !== fileIndex)
        );
    };


    const getTaskPos = (id: number | string) =>
        fourthSectionItems.findIndex((item: { id: string }) => item.id == id);
    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (!over || active.id === over.id) return;

        const originalPos = getTaskPos(active.id);
        const newPos = getTaskPos(over.id);

        if (originalPos !== -1 && newPos !== -1) {
            move(originalPos, newPos);
        }
    };

    useEffect(() => {
        fetchAboutData();
    }, []);

    const activeLegacy = Math.min(legacyTab, Math.max(0, fourthSectionItems.length - 1));
    const addLegacyEntry = () => {
        fourthSectionAppend({ year: "", description: "", images: [], year_ar: "", description_ar: "", title: "", title_ar: "" });
        setLegacyTab(fourthSectionItems.length); // open the new entry
    };
    const removeLegacyEntry = (index: number) => {
        fourthSectionRemove(index);
        setLegacyTab(Math.max(0, index - 1));
    };
    // Submit with errors: open the first Legacy entry that has one, then the usual scroll to the first error
    const onInvalid = (formErrors: typeof errors) => {
        const items = formErrors.fourthSection?.items;
        if (Array.isArray(items)) {
            const first = items.findIndex(Boolean);
            if (first >= 0) setLegacyTab(first);
        }
        showErrors();
    };
    const renderLegacyTabs = (column: "en" | "ar") =>
        fourthSectionItems.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-1" role="tablist">
                {fourthSectionItems.map((field, index) => {
                    const year =
                        (column === "ar" ? watch(`fourthSection.items.${index}.year_ar`) : "")?.trim() ||
                        watch(`fourthSection.items.${index}.year`)?.trim() ||
                        `Entry ${index + 1}`;
                    const hasError = !!errors.fourthSection?.items?.[index];
                    const isActive = index === activeLegacy;
                    return (
                        <button
                            key={field.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setLegacyTab(index)}
                            className={`px-3 py-1.5 rounded-md border text-sm transition-colors cursor-pointer ${
                                isActive
                                    ? "bg-primary text-white border-primary"
                                    : "bg-white text-slate-700 border-slate-200 hover:border-primary/50"
                            } ${hasError ? "ring-2 ring-red-500" : ""}`}
                        >
                            {year}
                        </button>
                    );
                })}
            </div>
        );

    return (
        <form id={LANG_TAB_FORM_ID} className={langTabs ? "grid grid-cols-1 gap-10" : "grid grid-cols-2 gap-10"} onSubmit={handleSubmit(handleAddAbout, onInvalid)}>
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
                                control={control}
                                rules={{ required: "Banner is required" }}
                                render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />}
                            />
                            {errors.banner && <p className="text-red-500">{errors.banner.message}</p>}
                        </div>
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Alt Tag</Label>
                                <Input type="text" placeholder="Alt Tag" {...register("bannerAlt")} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Page Title</Label>
                                <Input type="text" placeholder="Page Title" {...register("pageTitle")} />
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
                                {errors.firstSection?.title && (
                                    <p className="text-red-500">{errors.firstSection?.title.message}</p>
                                )}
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
                            </div>
                        </div>

                        <div>
                            <Label className="font-bold">Items</Label>
                            <div className="mt-1 grid grid-cols-2 gap-4 xl:grid-cols-4">
                                {firstSectionItems.map((field, index) => (
                                    <div key={field.id} className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 flex flex-col gap-3">
                                        <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Stat {index + 1}</span>
                                        <div className="absolute top-3 right-3">
                                            <RiDeleteBinLine
                                                onClick={() => firstSectionRemove(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Number</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Number"
                                                    {...register(`firstSection.items.${index}.number`)}
                                                />
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Value</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Value"
                                                    {...register(`firstSection.items.${index}.value`, {
                                                        required: "Value is required",
                                                    })}
                                                />
                                                {errors.firstSection?.items?.[index]?.value && (
                                                    <p className="text-red-500">
                                                        {errors.firstSection?.items?.[index]?.value.message}
                                                    </p>
                                                )}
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
                                            firstSectionAppend({ number: "", value: "", number_ar: "", value_ar: "" })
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
                    <Label main>Second Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-10">
                        <div className="flex flex-col gap-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="flex flex-col gap-2">
                                    <Label className="font-bold">Title</Label>
                                    <Input
                                        placeholder="Title"
                                        {...register("secondSection.title", {
                                            required: "Title is required",
                                        })}
                                    />
                                    {errors.secondSection?.title && (
                                        <p className="text-red-500">{errors.secondSection.title.message}</p>
                                    )}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label className="font-bold">Sub Title</Label>
                                    <Input placeholder="Sub Title" {...register("secondSection.subTitle")} />
                                </div>

                                <div className="col-span-2 flex flex-col gap-2">
                                    <Label className="font-bold">Description</Label>
                                    <textarea
                                        className="min-h-[120px] w-full rounded-md border border-black/20 bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        {...register("secondSection.description")}
                                    />
                                </div>
                            </div>

                            <div>
                                <Label className="font-bold">Items</Label>
                                <div className="mt-1 grid grid-cols-1 gap-4 xl:grid-cols-2">
                                    {secondSectionItems.map((field, index) => (
                                        <div
                                            key={field.id}
                                            className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3"
                                        >
                                            <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Item {index + 1}</span>
                                            <RiDeleteBinLine
                                                onClick={() => secondSectionRemove(index)}
                                                className="absolute top-3 right-3 cursor-pointer text-red-600"
                                            />

                                            <Input
                                                placeholder="Letter"
                                                {...register(`secondSection.items.${index}.letter`)}
                                            />

                                            <Input
                                                placeholder="Title"
                                                {...register(`secondSection.items.${index}.title`)}
                                            />

                                            <Input
                                                placeholder="Sub Title"
                                                {...register(`secondSection.items.${index}.subTitle`)}
                                            />

                                            <div className="col-span-2 flex flex-col gap-2">
                                                <Label className="font-bold">Description</Label>
                                                <textarea
                                                    className="min-h-[120px] w-full rounded-md border border-black/20 bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                                    {...register(`secondSection.items.${index}.description`)}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-end mt-2">
                                    <Button
                                        type="button"
                                        addItem
                                        onClick={() =>
                                            secondSectionAppend({
                                                letter: "",
                                                letter_ar: "",
                                                title: "",
                                                title_ar: "",
                                                subTitle: "",
                                                subTitle_ar: "",
                                                description: "",
                                                description_ar: "",
                                            })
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
                                {errors.thirdSection?.title && (
                                    <p className="text-red-500">{errors.thirdSection?.title.message}</p>
                                )}
                            </div>
                        </div>

                        <Label>Items</Label>
                        <div className="mt-1 flex flex-col gap-4">
                            {thirdSectionItems.map((field, index) => (
                                <div
                                    key={field.id}
                                    className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3"
                                >
                                    <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Value {index + 1}</span>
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
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex flex-col gap-2">
                                            <Label className="pl-3 font-bold">Description</Label>
                                            <Controller
                                                name={`thirdSection.items.${index}.description`}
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
                            ))}
                        </div>
                        <div className="flex justify-end mt-2">
                            <Button
                                type="button"
                                addItem
                                onClick={() =>
                                    thirdSectionAppend({ title: "", description: "", title_ar: "", description_ar: "" })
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
                                {errors.fourthSection?.title && (
                                    <p className="text-red-500">{errors.fourthSection?.title.message}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between mb-5">
                                <Label className="font-bold">Items</Label>
                                <Button
                                    disabled={fourthSectionItems.length < 2}
                                    type="button"
                                    className={`text-white text-[16px] ${reorderMode ? "bg-yellow-700" : "bg-green-700"}`}
                                    onClick={() => setReorderMode(!reorderMode)}
                                >
                                    {reorderMode ? "Done" : "Reorder"}
                                </Button>
                            </div>
                            <div className="mt-1 flex flex-col gap-4">

                                {reorderMode && (
                                    <DndContext
                                        collisionDetection={closestCorners}
                                        onDragEnd={handleDragEnd}
                                    >
                                        <SortableContext
                                            items={fourthSectionItems.map((item) => item.id)}
                                            strategy={verticalListSortingStrategy}
                                        >
                                            {fourthSectionItems?.map((item, index) => (
                                                <CompanyCard key={index} item={item} id={item.id} />
                                            ))}
                                        </SortableContext>
                                    </DndContext>
                                )}

                                {!reorderMode && renderLegacyTabs("en")}

                                {!reorderMode && fourthSectionItems.map((field, index) => (
                                    <div
                                        key={field.id}
                                        className={`relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3 ${index === activeLegacy ? "" : "hidden"}`}
                                    >
                                        <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Entry {index + 1}</span>
                                        <div className="absolute top-3 right-3">
                                            <RiDeleteBinLine
                                                onClick={() => removeLegacyEntry(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            {/* <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Image</Label>
                                                <Controller
                                                    name={`fourthSection.items.${index}.image`}
                                                    control={control}
                                                    rules={{ required: "Image is required" }}
                                                    render={({ field }) => (
                                                        <ImageUploader value={field.value} onChange={field.onChange} />
                                                    )}
                                                />
                                                {errors.fourthSection?.items?.[index]?.image && (
                                                    <p className="text-red-500">
                                                        {errors.fourthSection?.items?.[index]?.image.message}
                                                    </p>
                                                )}
                                            </div> */}

                                            <div className="flex flex-col gap-2">
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Year</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Year"
                                                            {...register(`fourthSection.items.${index}.year`, {
                                                                required: "Value is required",
                                                            })}
                                                        />
                                                        {errors.fourthSection?.items?.[index]?.year && (
                                                            <p className="text-red-500">
                                                                {errors.fourthSection?.items?.[index]?.year.message}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Description</Label>
                                                        <Controller
                                                            name={`fourthSection.items.${index}.description`}
                                                            control={control}
                                                            render={({ field }) => {
                                                                return (
                                                                    <Textarea value={field.value} onChange={field.onChange} />
                                                                );
                                                            }}
                                                        />
                                                        {errors.fourthSection?.items?.[index]?.description && (
                                                            <p className="text-red-500">
                                                                {errors.fourthSection?.items?.[index]?.description.message}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                                {/* <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Alt Tag</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Alt Tag"
                                                        {...register(`fourthSection.items.${index}.imageAlt`, {
                                                            required: "Value is required",
                                                        })}
                                                    />
                                                    {errors.fourthSection?.items?.[index]?.imageAlt && (
                                                        <p className="text-red-500">
                                                            {errors.fourthSection?.items?.[index]?.imageAlt.message}
                                                        </p>
                                                    )}
                                                </div> */}
                                            </div>
                                        </div>

                                        <div className="flex gap-2 justify-end items-end">
                                            <div>
                                                <Button
                                                    type="button"
                                                    className="w-full cursor-pointer text-white bg-green-400 text-[16px]"
                                                    onClick={() => {
                                                        handleAddImage(index);
                                                    }}
                                                >
                                                    Add Image
                                                </Button>
                                            </div>
                                        </div>

                                        {(watch(`fourthSection.items.${index}.images`) || []).map(
                                            (img, fileIndex) => (
                                                <div key={fileIndex} className="relative flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3">
                                                    <Controller
                                                        name={`fourthSection.items.${index}.images.${fileIndex}.image`}
                                                        control={control}
                                                        render={({ field }) => (
                                                            <ImageUploader
                                                                value={field.value}
                                                                onChange={field.onChange}
                                                            />
                                                        )}
                                                    />

                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Image Alt</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Image Alt"
                                                            {...register(`fourthSection.items.${index}.images.${fileIndex}.imageAlt`)}
                                                        />
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Title (optional)</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Title"
                                                            {...register(`fourthSection.items.${index}.images.${fileIndex}.title`)}
                                                        />
                                                        <FormError
                                                            error={errors.fourthSection?.items?.[index]?.images?.[fileIndex]?.title?.message}
                                                        />
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Subtitle (optional)</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Subtitle"
                                                            {...register(`fourthSection.items.${index}.images.${fileIndex}.subtitle`)}
                                                        />
                                                    </div>

                                                    {!img.image && <RiDeleteBinLine
                                                        onClick={() => handleRemoveImage(index, fileIndex)}
                                                        className="absolute top-3 right-3 cursor-pointer text-red-600"
                                                    />}
                                                </div>
                                            )
                                        )}
                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-end mt-2">
                                <Button
                                    type="button"
                                    addItem
                                    onClick={addLegacyEntry}
                                >
                                    Add Item
                                </Button>
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                {renderClientsSection("en")}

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
                                {errors.fifthSection?.title && (
                                    <p className="text-red-500">{errors.fifthSection?.title.message}</p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Button Text</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    {...register("fifthSection.buttonText", {
                                        required: "Title is required",
                                    })}
                                />
                                {errors.fifthSection?.buttonText && (
                                    <p className="text-red-500">{errors.fifthSection?.buttonText.message}</p>
                                )}
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Button Link</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    {...register("fifthSection.buttonLink", {
                                        required: "Title is required",
                                    })}
                                />
                                {errors.fifthSection?.buttonLink && (
                                    <p className="text-red-500">{errors.fifthSection?.buttonLink.message}</p>
                                )}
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
                        <div>
                            <Controller
                                name="banner"
                                control={control}
                                rules={{ required: "Banner is required" }}
                                render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />}
                            />
                            {errors.banner && <p className="text-red-500">{errors.banner.message}</p>}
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
                        </div>

                        <div>
                            <Label className="font-bold">Items</Label>
                            <div className="mt-1 grid grid-cols-2 gap-4 xl:grid-cols-4">
                                {firstSectionItems.map((field, index) => (
                                    <div key={field.id} className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 flex flex-col gap-3">
                                        <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Stat {index + 1}</span>
                                        <div className="absolute top-3 right-3">
                                            <RiDeleteBinLine
                                                onClick={() => firstSectionRemove(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Number</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Number"
                                                    {...register(`firstSection.items.${index}.number_ar`)}
                                                />
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Value</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Value"
                                                    {...register(`firstSection.items.${index}.value_ar`)}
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
                                            firstSectionAppend({ number: "", value: "", number_ar: "", value_ar: "" })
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
                    <Label main>Second Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-10">
                        <div className="flex flex-col gap-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div className="flex flex-col gap-2">
                                    <Label className="font-bold">Title</Label>
                                    <Input placeholder="Title" {...register("secondSection.title_ar")} />
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Label className="font-bold">Sub Title</Label>
                                    <Input placeholder="Sub Title" {...register("secondSection.subTitle_ar")} />
                                </div>

                                <div className="col-span-2 flex flex-col gap-2">
                                    <Label className="font-bold">Description</Label>
                                    <textarea
                                        className="min-h-[120px] w-full rounded-md border border-black/20 bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        {...register("secondSection.description_ar")}
                                    />
                                </div>
                            </div>

                            <div>
                                <Label className="font-bold">Items</Label>
                                <div className="mt-1 grid grid-cols-1 gap-4 xl:grid-cols-2">
                                    {secondSectionItems.map((field, index) => (
                                        <div
                                            key={field.id}
                                            className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3"
                                        >
                                            <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Item {index + 1}</span>
                                            <RiDeleteBinLine
                                                onClick={() => secondSectionRemove(index)}
                                                className="absolute top-3 right-3 cursor-pointer text-red-600"
                                            />

                                            <Input
                                                placeholder="Letter"
                                                {...register(`secondSection.items.${index}.letter_ar`)}
                                            />

                                            <Input
                                                placeholder="Title"
                                                {...register(`secondSection.items.${index}.title_ar`)}
                                            />

                                            <Input
                                                placeholder="Sub Title"
                                                {...register(`secondSection.items.${index}.subTitle_ar`)}
                                            />

                                            <div className="col-span-2 flex flex-col gap-2">
                                                <Label className="font-bold">Description</Label>
                                                <textarea
                                                    className="min-h-[120px] w-full rounded-md border border-black/20 bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                                    {...register(`secondSection.items.${index}.description_ar`)}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-end mt-2">
                                    <Button
                                        type="button"
                                        addItem
                                        onClick={() =>
                                            secondSectionAppend({
                                                letter: "",
                                                letter_ar: "",
                                                title: "",
                                                title_ar: "",
                                                subTitle: "",
                                                subTitle_ar: "",
                                                description: "",
                                                description_ar: "",
                                            })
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
                    <Label main>Third Section</Label>

                    <div className="p-5 rounded-md flex flex-col gap-5">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-2">
                                <Label className="font-bold">Title</Label>
                                <Input type="text" placeholder="Title" {...register(`thirdSection.title_ar`)} />
                            </div>
                        </div>

                        <Label>Items</Label>
                        <div className="mt-1 flex flex-col gap-4">
                            {thirdSectionItems.map((field, index) => (
                                <div
                                    key={field.id}
                                    className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3"
                                >
                                    <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Value {index + 1}</span>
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
                                            <Controller
                                                name={`thirdSection.items.${index}.description_ar`}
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
                            ))}
                        </div>
                        <div className="flex justify-end mt-2">
                            <Button
                                type="button"
                                addItem
                                onClick={() =>
                                    thirdSectionAppend({ title: "", description: "", title_ar: "", description_ar: "" })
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
                                <Input type="text" placeholder="Title" {...register("fourthSection.title_ar")} />
                            </div>
                        </div>

                        <div>
                            <Label className="font-bold">Items</Label>
                            <div className="mt-1 flex flex-col gap-4">
                                {renderLegacyTabs("ar")}

                                {fourthSectionItems.map((field, index) => (
                                    <div
                                        key={field.id}
                                        className={`relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3 ${index === activeLegacy ? "" : "hidden"}`}
                                    >
                                        <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Entry {index + 1}</span>
                                        <div className="absolute top-3 right-3">
                                            <RiDeleteBinLine
                                                onClick={() => removeLegacyEntry(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            {/* <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Image</Label>
                                                <Controller
                                                    name={`fourthSection.items.${index}.image`}
                                                    control={control}
                                                    rules={{ required: "Image is required" }}
                                                    render={({ field }) => (
                                                        <ImageUploader value={field.value} onChange={field.onChange} />
                                                    )}
                                                />
                                                {errors.fourthSection?.items?.[index]?.image && (
                                                    <p className="text-red-500">
                                                        {errors.fourthSection?.items?.[index]?.image.message}
                                                    </p>
                                                )}
                                            </div> */}

                                            {/* <div className="flex flex-col gap-2">
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Alt Tag</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Alt Tag"
                                                        {...register(`fourthSection.items.${index}.imageAlt_ar`)}
                                                    />
                                                </div>
                                            </div> */}
                                            <div className="flex flex-col gap-2">
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Year</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Year"
                                                        {...register(`fourthSection.items.${index}.year_ar`)}
                                                    />
                                                </div>
                                            </div>


                                            <div className="flex flex-col gap-2">
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Description</Label>
                                                    <Controller
                                                        name={`fourthSection.items.${index}.description_ar`}
                                                        control={control}
                                                        render={({ field }) => {
                                                            return (
                                                                <Textarea value={field.value} onChange={field.onChange} />
                                                            );
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </div>


                                        <div className="flex gap-2 justify-end items-end invisible">
                                            <div>
                                                <Button
                                                    type="button"
                                                    className="w-full cursor-pointer text-white bg-green-400 text-[16px]"
                                                    onClick={() => {
                                                        handleAddImage(index);
                                                    }}
                                                >
                                                    Add Image
                                                </Button>
                                            </div>
                                        </div>

                                        {(watch(`fourthSection.items.${index}.images`) || []).map(
                                            (img, fileIndex) => (
                                                <div key={fileIndex} className="relative flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3">
                                                    <Controller
                                                        name={`fourthSection.items.${index}.images.${fileIndex}.image`}
                                                        control={control}
                                                        render={({ field }) => (
                                                            <ImageUploader
                                                                value={field.value}
                                                                onChange={field.onChange}
                                                            />
                                                        )}
                                                    />
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Image Alt</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Image Alt"
                                                            {...register(`fourthSection.items.${index}.images.${fileIndex}.imageAlt_ar`)}
                                                        />
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Title</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Title"
                                                            {...register(`fourthSection.items.${index}.images.${fileIndex}.title_ar`)}
                                                        />
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Subtitle (optional)</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Subtitle"
                                                            {...register(`fourthSection.items.${index}.images.${fileIndex}.subtitle_ar`)}
                                                        />
                                                    </div>

                                                    {!img && <RiDeleteBinLine
                                                        onClick={() => handleRemoveImage(index, fileIndex)}
                                                        className="absolute top-3 right-3 cursor-pointer text-red-600"
                                                    />}
                                                </div>
                                            )
                                        )}

                                    </div>
                                ))}
                            </div>
                            <div className="flex justify-end mt-2">
                                <Button
                                    type="button"
                                    addItem
                                    onClick={addLegacyEntry}
                                >
                                    Add Item
                                </Button>
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                {renderClientsSection("ar")}

                <AdminItemContainer>
                    <Label main>Fifth Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Title</Label>
                                <Input type="text" placeholder="Title" {...register("fifthSection.title_ar")} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Button Text</Label>
                                <Input type="text" placeholder="Title" {...register("fifthSection.buttonText_ar")} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Button Link</Label>
                                <Input type="text" placeholder="Title" {...register("fifthSection.buttonLink_ar")} />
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
                            <Textarea rows={5} dir="ltr" className="font-mono text-xs" placeholder='{"@context": "https://schema.org", ...}' {...register("script_ar")} />
                            <p className="text-xs text-black/50">Structured data (JSON-LD) for this page. Paste the JSON or the full &lt;script type=&quot;application/ld+json&quot;&gt; tag; anything else is ignored. Empty = the English script is used.</p>
                        </div>
                    </div>
                </AdminItemContainer>
            </div>

            {/* with the language tabs, Submit sits in the top bar */}
            <div className={langTabs ? "hidden" : "flex col-span-2"}>
                <Button type="submit" className="cursor-pointer text-white text-[16px] w-full">
                    Submit
                </Button>
            </div>
        </form>
    );
};

export default AboutPage;
