"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect } from "react";

import { useForm, useFieldArray, Controller } from "react-hook-form";
import { LANG_TAB_FORM_ID, useAdminLangTab } from "@/contexts/adminLangTab";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/ui/image-uploader";
import { RiDeleteBinLine } from "react-icons/ri";
import { Textarea } from "@/components/ui/textarea";
import AdminItemContainer from "@/app/components/common/AdminItemContainer";
import { VideoUploader } from "@/components/ui/video-uploader";

interface MEPFormProps {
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
    title: string;
    title_ar: string;
    description: string;
    description_ar: string;
    homeImage: string;
    homeImageAlt: string;
    homeImageAlt_ar: string;
    link: string;
    firstSection: {
        title: string;
        title_ar: string;
        description: string;
        description_ar: string;
        video: string;
        poster: string;
        headProfilePic: string;
        headProfilePicAlt: string;
        headProfilePicAlt_ar: string;
        headName: string;
        headName_ar: string;
        headDesignation: string;
        headDesignation_ar: string;
    };
    secondSection: {
        title: string;
        title_ar: string;
        items: {
            image: string;
            imageAlt: string;
            imageAlt_ar: string;
            title: string;
            title_ar: string;
            // shown under the title on the website (ExpertiseSec reads item.desc)
            desc?: string;
            desc_ar?: string;
        }[];
    };
    thirdSection: {
        title: string;
        title_ar: string;
        items: {
            image: string;
            imageAlt: string;
            imageAlt_ar: string;
            title: string;
            title_ar: string;
        }[];
    };
    fourthSection: {
        title: string;
        title_ar: string;
        items: {
            image: string;
            imageAlt: string;
            imageAlt_ar: string;
            logo: string;
            logoAlt: string;
            logoAlt_ar: string;
            title: string;
            title_ar: string;
            description: string;
            description_ar: string;
        }[];
    };
    fifthSection: {
        title: string;
        title_ar: string;
        items: {
            image: string;
            imageAlt: string;
            imageAlt_ar: string;
            title: string;
            title_ar: string;
            description: string;
            description_ar: string;
        }[];
    };
}

const MEPPage = () => {
    const {
        register,
        handleSubmit,
        setValue,
        control,
        formState: { errors },
    } = useForm<MEPFormProps>();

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
        fields: fourthSectionItems,
        append: fourthSectionAppend,
        remove: fourthSectionRemove,
    } = useFieldArray({
        control,
        name: "fourthSection.items",
    });

    const handleAddMEP = async (data: MEPFormProps) => {
        try {
            const response = await fetch(`/api/admin/services/mep`, {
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

    const fetchMEPData = async () => {
        try {
            const response = await fetch(`/api/admin/services/mep`);
            if (response.ok) {
                const data = await response.json();
                setValue("banner", data.data.banner);
                setValue("bannerAlt", data.data.bannerAlt);
                setValue("bannerAlt_ar", data.data.bannerAlt_ar);
                setValue("pageTitle", data.data.pageTitle);
                setValue("pageTitle_ar", data.data.pageTitle_ar);
                setValue("title", data.data.title);
                setValue("title_ar", data.data.title_ar);
                setValue("description", data.data.description);
                setValue("description_ar", data.data.description_ar);
                setValue("homeImage", data.data.homeImage);
                setValue("homeImageAlt", data.data.homeImageAlt);
                setValue("homeImageAlt_ar", data.data.homeImageAlt_ar);
                setValue("link", data.data.link);
                setValue("metaTitle", data.data.metaTitle);
                setValue("metaTitle_ar", data.data.metaTitle_ar);
                setValue("metaDescription", data.data.metaDescription);
                setValue("metaDescription_ar", data.data.metaDescription_ar);
                setValue("script", data.data.script ?? "");
                setValue("script_ar", data.data.script_ar ?? "");
                setValue("firstSection", data.data.firstSection);
                setValue("secondSection", data.data.secondSection);
                setValue("secondSection.items", data.data.secondSection.items);
                setValue("thirdSection", data.data.thirdSection);
                setValue("thirdSection.items", data.data.thirdSection.items);
                setValue("fourthSection", data.data.fourthSection);
                setValue("fourthSection.items", data.data.fourthSection.items);
                setValue("fifthSection", data.data.fifthSection);
                setValue("fifthSection.items", data.data.fifthSection.items);
            } else {
                const data = await response.json();
                alert(data.message);
            }
        } catch {
        }
    };

    useEffect(() => {
        fetchMEPData();
    }, []);

    return (
        <form id={LANG_TAB_FORM_ID} className={langTabs ? "grid grid-cols-1 gap-10" : "grid grid-cols-2 gap-10"} onSubmit={handleSubmit(handleAddMEP, showErrors)}>
            {/*English Version */}
            <div className={langColumn("en", "flex flex-col gap-5")}>
                <AdminItemContainer>
                    <Label className="" main>
                        Banner
                    </Label>
                    <div className="p-5 flex flex-col gap-6">
                        {/* the banner at the top of this service page */}
                        <div className="flex flex-col gap-3">
                            <div>
                                <p className="text-sm font-semibold text-slate-800">Page Banner</p>
                                <p className="text-xs text-slate-500">Shown at the top of this service page.</p>
                            </div>
                            <div className="grid grid-cols-2 gap-5">
                        <div>
                            <Controller
                                name="banner"
                                control={control}
                                rules={{ required: "Banner is required" }}
                                render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />}
                            />
                            {errors.banner && <p className="text-red-500">{errors.banner.message}</p>}
                        </div>
                                <div className="flex flex-col gap-3">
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
                        </div>
                        {/* not on this page: the Home page Services section and the Projects page service filter */}
                        <div className="flex flex-col gap-3 border-t border-slate-200 pt-5">
                            <div>
                                <p className="text-sm font-semibold text-slate-800">Home Page &amp; Project Selector</p>
                                <p className="text-xs text-slate-500">Used on the Home page&apos;s Services section and the Projects page service filter, not in this page&apos;s banner.</p>
                            </div>
                            <div className="grid grid-cols-2 gap-5">
                            <div className="flex flex-col gap-2">
                                <div className="flex flex-col gap-2">
                                    <Label className="font-bold">Home Image</Label>
                                    <Controller
                                        name={`homeImage`}
                                        control={control}
                                        rules={{ required: "Image is required" }}
                                        render={({ field }) => (
                                            <ImageUploader value={field.value} onChange={field.onChange} />
                                        )}
                                    />
                                    {errors.homeImage && <p className="text-red-500">{errors.homeImage.message}</p>}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <div className="flex flex-col gap-2">
                                        <Label className="font-bold">Home Image Alt Tag</Label>
                                        <Input
                                            type="text"
                                            placeholder="Alt Tag"
                                            {...register(`homeImageAlt`, {
                                                required: "Value is required",
                                            })}
                                        />
                                        {errors.homeImageAlt && (
                                            <p className="text-red-500">{errors.homeImageAlt.message}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                                <div className="flex flex-col gap-3">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Title (for home and project page selector)</Label>
                                <Input type="text" placeholder="Title" {...register("title")} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Description (for home)</Label>
                                <Textarea {...register("description")} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Link (for home)</Label>
                                <Input type="text" placeholder="Link" {...register("link")} />
                            </div>
                                </div>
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

                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-2">
                                <Label className="">Video</Label>
                                <Controller
                                    name="firstSection.video"
                                    control={control}
                                    rules={{ required: "Video is required" }}
                                    render={({ field }) => <VideoUploader value={field.value} onChange={field.onChange} />}
                                />
                                {errors.firstSection?.video && (
                                    <p className="text-red-500">{errors.firstSection?.video?.message}</p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-2">
                                <Label className="text-[16px] font-light">Poster</Label>
                                <Controller
                                    name="firstSection.poster"
                                    control={control}
                                    rules={{ required: "Poster is required" }}
                                    render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />}
                                />
                                {errors.firstSection?.poster && (
                                    <p className="text-red-500">{errors.firstSection?.poster?.message}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>Second Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Title</Label>
                                <Input
                                    type="text"
                                    placeholder="Title"
                                    {...register("secondSection.title", {
                                        required: "Title is required",
                                    })}
                                />
                                {errors.secondSection?.title && (
                                    <p className="text-red-500">{errors.secondSection?.title.message}</p>
                                )}
                            </div>
                            <div>
                                <Label className="font-bold">Items</Label>
                                <div className="mt-1 grid grid-cols-1 gap-4 xl:grid-cols-2">
                                    {secondSectionItems.map((field, index) => (
                                        <div
                                            key={field.id}
                                            className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3"
                                        >
                                            <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Expertise {index + 1}</span>
                                            <div className="absolute top-3 right-3">
                                                <RiDeleteBinLine
                                                    onClick={() => secondSectionRemove(index)}
                                                    className="cursor-pointer text-red-600"
                                                />
                                            </div>

                                            <div className="flex flex-col gap-2">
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
                                                    {errors.secondSection?.items?.[index]?.image && (
                                                        <p className="text-red-500">
                                                            {errors.secondSection?.items?.[index]?.image.message}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Alt Tag</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Alt Tag"
                                                            {...register(`secondSection.items.${index}.imageAlt`, {
                                                                required: "Value is required",
                                                            })}
                                                        />
                                                        {errors.secondSection?.items?.[index]?.imageAlt && (
                                                            <p className="text-red-500">
                                                                {errors.secondSection?.items?.[index]?.imageAlt.message}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Title</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Title"
                                                            {...register(`secondSection.items.${index}.title`, {
                                                                required: "Value is required",
                                                            })}
                                                        />
                                                        {errors.secondSection?.items?.[index]?.title && (
                                                            <p className="text-red-500">
                                                                {errors.secondSection?.items?.[index]?.title.message}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Description</Label>
                                                        <Textarea placeholder="Description" {...register(`secondSection.items.${index}.desc`)} />
                                                    </div>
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
                                            secondSectionAppend({
                                                title: "",
                                                image: "",
                                                imageAlt: "",
                                                title_ar: "",
                                                imageAlt_ar: "",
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
                            <Label className="font-bold">Items</Label>
                            <div className="mt-1 grid grid-cols-1 gap-4 xl:grid-cols-2">
                                {fourthSectionItems.map((field, index) => (
                                    <div
                                        key={field.id}
                                        className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3"
                                    >
                                        <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Item {index + 1}</span>
                                        <div className="absolute top-3 right-3">
                                            <RiDeleteBinLine
                                                onClick={() => fourthSectionRemove(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-2">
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
                                                {errors.fourthSection?.items?.[index]?.image && (
                                                    <p className="text-red-500">
                                                        {errors.fourthSection?.items?.[index]?.image.message}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <div className="flex flex-col gap-2">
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
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Logo</Label>
                                                <Controller
                                                    name={`fourthSection.items.${index}.logo`}
                                                    control={control}
                                                    rules={{ required: "Logo is required" }}
                                                    render={({ field }) => (
                                                        <ImageUploader isLogo value={field.value} onChange={field.onChange} />
                                                    )}
                                                />
                                                {errors.fourthSection?.items?.[index]?.logo && (
                                                    <p className="text-red-500">
                                                        {errors.fourthSection?.items?.[index]?.logo.message}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Alt Tag</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Alt Tag"
                                                        {...register(`fourthSection.items.${index}.logoAlt`, {
                                                            required: "Value is required",
                                                        })}
                                                    />
                                                    {errors.fourthSection?.items?.[index]?.logoAlt && (
                                                        <p className="text-red-500">
                                                            {errors.fourthSection?.items?.[index]?.logoAlt.message}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="col-span-2 gap-2">
                                            <div className="flex flex-col gap-2">
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Title</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Title"
                                                        {...register(`fourthSection.items.${index}.title`, {
                                                            required: "Title is required",
                                                        })}
                                                    />
                                                    {errors.fourthSection?.items?.[index]?.title && (
                                                        <p className="text-red-500">
                                                            {errors.fourthSection?.items?.[index]?.title.message}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Description</Label>
                                                    <Textarea
                                                        placeholder="Description"
                                                        {...register(`fourthSection.items.${index}.description`, {
                                                            required: "Description is required",
                                                        })}
                                                    />
                                                    {errors.fourthSection?.items?.[index]?.description && (
                                                        <p className="text-red-500">
                                                            {errors.fourthSection?.items?.[index]?.description.message}
                                                        </p>
                                                    )}
                                                </div>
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
                                            image: "",
                                            imageAlt: "",
                                            imageAlt_ar: "",
                                            title_ar: "",
                                            logo: "",
                                            logoAlt: "",
                                            logoAlt_ar: "",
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
                </AdminItemContainer>

                {/* 
                <AdminItemContainer>
                <Label main>Fifth Section</Label>
                <div className='p-5 rounded-md flex flex-col gap-2'>
                    <div className='flex flex-col gap-2'>
                        <div className='flex flex-col gap-1'>
                            <Label className='font-bold'>Title</Label>
                            <Input type='text' placeholder='Title' {...register("fifthSection.title", {
                                required: "Title is required"
                            })} />
                            {errors.fifthSection?.title && <p className='text-red-500'>{errors.fifthSection?.title.message}</p>}
                        </div>    
                    </div>


                    <div>
                    <Label className='font-bold'>Items</Label>
                <div className='border p-2 rounded-md flex flex-col gap-5'>


                    {fifthSectionItems.map((field, index) => (
                        <div key={field.id} className='grid grid-cols-2 gap-2 relative border-b pb-5 last:border-b-0'>
                            <div className='absolute top-2 right-2'>
                                <RiDeleteBinLine onClick={() => fifthSectionRemove(index)} className='cursor-pointer text-red-600' />
                            </div>

                            <div className='flex flex-col gap-2'>
                                <div className='flex flex-col gap-2'>
                                    <Label className='font-bold'>Image</Label>
                                    <Controller
                                        name={`fifthSection.items.${index}.image`}
                                        control={control}
                                        rules={{ required: "Image is required" }}
                                        render={({ field }) => (
                                            <ImageUploader
                                                value={field.value}
                                                onChange={field.onChange}
                                            />
                                        )}
                                    />
                                    {errors.fifthSection?.items?.[index]?.image && (
                                        <p className="text-red-500">{errors.fifthSection?.items?.[index]?.image.message}</p>
                                    )}
                                </div>

                                <div className='flex flex-col gap-2'>
                                <div className='flex flex-col gap-2'>
                                    <Label className='font-bold'>Alt Tag</Label>
                                    <Input type='text' placeholder='Alt Tag' {...register(`fifthSection.items.${index}.imageAlt`, {
                                        required: "Value is required"
                                    })} />
                                    {errors.fifthSection?.items?.[index]?.imageAlt && <p className='text-red-500'>{errors.fifthSection?.items?.[index]?.imageAlt.message}</p>}
                                </div>
                            </div>


                            </div>

                            <div className='flex flex-col gap-2'>
                            <div className='flex flex-col gap-2'>
                                <div className='flex flex-col gap-2'>
                                    <Label className='font-bold'>Title</Label>
                                    <Input type='text' placeholder='Title' {...register(`fifthSection.items.${index}.title`, {
                                        required: "Value is required"
                                    })} />
                                    {errors.fifthSection?.items?.[index]?.title && <p className='text-red-500'>{errors.fifthSection?.items?.[index]?.title.message}</p>}
                                </div>

                                <div>
                            <Label className="text-sm font-bold">Description</Label>
                            <Controller name={`fifthSection.items.${index}.description`} control={control} rules={{ required: "Description is required" }} render={({ field }) => {
                                return <Textarea value={field.value} onChange={field.onChange} />
                            }} />
                        </div>

                            </div>

                            </div>

                        </div>
                    ))}

                    

                </div>
                <div className='flex justify-end mt-2'>
                        <Button type='button' addItem onClick={() => fifthSectionAppend({ title: "",title_ar: "",image:"", imageAlt:"",imageAlt_ar:"", description_ar: "",description:"" })}>Add Item</Button>
                    </div>
                </div>
                    

                </div>
                </AdminItemContainer> */}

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
                    <div className="p-5 flex flex-col gap-6">
                        {/* the banner at the top of this service page */}
                        <div className="flex flex-col gap-3">
                            <div>
                                <p className="text-sm font-semibold text-slate-800">Page Banner</p>
                                <p className="text-xs text-slate-500">Shown at the top of this service page.</p>
                            </div>
                            <div className="grid grid-cols-2 gap-5">
                        <div>
                            <Controller
                                name="banner"
                                control={control}
                                rules={{ required: "Banner is required" }}
                                render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />}
                            />
                            {errors.banner && <p className="text-red-500">{errors.banner.message}</p>}
                        </div>
                                <div className="flex flex-col gap-3">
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
                        </div>
                        {/* not on this page: the Home page Services section and the Projects page service filter */}
                        <div className="flex flex-col gap-3 border-t border-slate-200 pt-5">
                            <div>
                                <p className="text-sm font-semibold text-slate-800">Home Page &amp; Project Selector</p>
                                <p className="text-xs text-slate-500">Used on the Home page&apos;s Services section and the Projects page service filter, not in this page&apos;s banner.</p>
                            </div>
                            <div className="grid grid-cols-2 gap-5">
                            <div className="flex flex-col gap-2">
                                <div className="flex flex-col gap-2">
                                    <Label className="font-bold">Home Image</Label>
                                    <Controller
                                        name={`homeImage`}
                                        control={control}
                                        rules={{ required: "Image is required" }}
                                        render={({ field }) => (
                                            <ImageUploader value={field.value} onChange={field.onChange} />
                                        )}
                                    />
                                    {errors.homeImage && <p className="text-red-500">{errors.homeImage.message}</p>}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <div className="flex flex-col gap-2">
                                        <Label className="font-bold">Home Image Alt Tag</Label>
                                        <Input type="text" placeholder="Alt Tag" {...register(`homeImageAlt_ar`)} />
                                    </div>
                                </div>
                            </div>
                                <div className="flex flex-col gap-3">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Title (for home and project page selector)</Label>
                                <Input type="text" placeholder="Title" {...register("title_ar")} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Description (for home)</Label>
                                <Textarea {...register("description_ar")} />
                            </div>
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Link (for home)</Label>
                                <Input type="text" placeholder="Link" disabled />
                            </div>
                                </div>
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

                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-2">
                                <Label className="">Video</Label>
                                <Controller
                                    name="firstSection.video"
                                    control={control}
                                    rules={{ required: "Video is required" }}
                                    render={({ field }) => <VideoUploader value={field.value} onChange={field.onChange} />}
                                />
                                {errors.firstSection?.video && (
                                    <p className="text-red-500">{errors.firstSection?.video?.message}</p>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-2">
                                <Label className="text-[16px] font-light">Poster</Label>
                                <Controller
                                    name="firstSection.poster"
                                    control={control}
                                    rules={{ required: "Poster is required" }}
                                    render={({ field }) => <ImageUploader value={field.value} onChange={field.onChange} />}
                                />
                                {errors.firstSection?.poster && (
                                    <p className="text-red-500">{errors.firstSection?.poster?.message}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </AdminItemContainer>

                <AdminItemContainer>
                    <Label main>Second Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="flex flex-col gap-1">
                                <Label className="font-bold">Title</Label>
                                <Input type="text" placeholder="Title" {...register("secondSection.title_ar")} />
                            </div>

                            <div>
                                <Label className="font-bold">Items</Label>
                                <div className="mt-1 grid grid-cols-1 gap-4 xl:grid-cols-2">
                                    {secondSectionItems.map((field, index) => (
                                        <div
                                            key={field.id}
                                            className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3"
                                        >
                                            <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Expertise {index + 1}</span>
                                            <div className="absolute top-3 right-3">
                                                <RiDeleteBinLine
                                                    onClick={() => secondSectionRemove(index)}
                                                    className="cursor-pointer text-red-600"
                                                />
                                            </div>

                                            <div className="flex flex-col gap-2">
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
                                                    {errors.secondSection?.items?.[index]?.image && (
                                                        <p className="text-red-500">
                                                            {errors.secondSection?.items?.[index]?.image.message}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Alt Tag</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Alt Tag"
                                                            {...register(`secondSection.items.${index}.imageAlt_ar`)}
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Title</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Title"
                                                            {...register(`secondSection.items.${index}.title_ar`)}
                                                        />
                                                    </div>
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">Description</Label>
                                                        <Textarea placeholder="Description" {...register(`secondSection.items.${index}.desc_ar`)} />
                                                    </div>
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
                                            secondSectionAppend({
                                                title: "",
                                                image: "",
                                                imageAlt: "",
                                                title_ar: "",
                                                imageAlt_ar: "",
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
                            <div className="mt-1 grid grid-cols-1 gap-4 xl:grid-cols-2">
                                {fourthSectionItems.map((field, index) => (
                                    <div
                                        key={field.id}
                                        className="relative rounded-lg border border-slate-200 bg-slate-50/70 p-4 pt-10 grid grid-cols-2 gap-3"
                                    >
                                        <span className="absolute left-4 top-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Item {index + 1}</span>
                                        <div className="absolute top-3 right-3">
                                            <RiDeleteBinLine
                                                onClick={() => fourthSectionRemove(index)}
                                                className="cursor-pointer text-red-600"
                                            />
                                        </div>

                                        <div className="flex flex-col gap-2">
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
                                                {errors.fourthSection?.items?.[index]?.image && (
                                                    <p className="text-red-500">
                                                        {errors.fourthSection?.items?.[index]?.image.message}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Alt Tag</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Alt Tag"
                                                        {...register(`fourthSection.items.${index}.imageAlt_ar`)}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-2">
                                                <Label className="font-bold">Logo</Label>
                                                <Controller
                                                    name={`fourthSection.items.${index}.logo`}
                                                    control={control}
                                                    rules={{ required: "Logo is required" }}
                                                    render={({ field }) => (
                                                        <ImageUploader isLogo value={field.value} onChange={field.onChange} />
                                                    )}
                                                />
                                                {errors.fourthSection?.items?.[index]?.logo && (
                                                    <p className="text-red-500">
                                                        {errors.fourthSection?.items?.[index]?.logo.message}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Alt Tag</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Alt Tag"
                                                        {...register(`fourthSection.items.${index}.logoAlt_ar`)}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="col-span-2 gap-2">
                                            <div className="flex flex-col gap-2">
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Title</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Title"
                                                        {...register(`fourthSection.items.${index}.title_ar`)}
                                                    />
                                                </div>

                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">Description</Label>
                                                    <Textarea
                                                        placeholder="Description"
                                                        {...register(`fourthSection.items.${index}.description_ar`)}
                                                    />
                                                </div>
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
                                            image: "",
                                            title_ar: "",
                                            imageAlt_ar: "",
                                            imageAlt: "",
                                            logo: "",
                                            logoAlt: "",
                                            logoAlt_ar: "",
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
                </AdminItemContainer>

                {/* 
                <AdminItemContainer>
                <Label main>Fifth Section</Label>
                <div className='p-5 rounded-md flex flex-col gap-2'>
                    <div className='flex flex-col gap-2'>
                        <div className='flex flex-col gap-1'>
                            <Label className='font-bold'>Title</Label>
                            <Input type='text' placeholder='Title' {...register("fifthSection.title_ar")} />
                        </div>    
                    </div>


                    <div>
                    <Label className='font-bold'>Items</Label>
                <div className='border p-2 rounded-md flex flex-col gap-5'>


                    {fifthSectionItems.map((field, index) => (
                        <div key={field.id} className='grid grid-cols-2 gap-2 relative border-b pb-5 last:border-b-0'>
                            <div className='absolute top-2 right-2'>
                                <RiDeleteBinLine onClick={() => fifthSectionRemove(index)} className='cursor-pointer text-red-600' />
                            </div>

                            <div className='flex flex-col gap-2'>
                                <div className='flex flex-col gap-2'>
                                    <Label className='font-bold'>Image</Label>
                                    <Controller
                                        name={`fifthSection.items.${index}.image`}
                                        control={control}
                                        rules={{ required: "Image is required" }}
                                        render={({ field }) => (
                                            <ImageUploader
                                                value={field.value}
                                                onChange={field.onChange}
                                            />
                                        )}
                                    />
                                    {errors.fifthSection?.items?.[index]?.image && (
                                        <p className="text-red-500">{errors.fifthSection?.items?.[index]?.image.message}</p>
                                    )}
                                </div>

                                <div className='flex flex-col gap-2'>
                                <div className='flex flex-col gap-2'>
                                    <Label className='font-bold'>Alt Tag</Label>
                                    <Input type='text' placeholder='Alt Tag' {...register(`fifthSection.items.${index}.imageAlt_ar`)} />
                                </div>
                            </div>


                            </div>

                            <div className='flex flex-col gap-2'>
                            <div className='flex flex-col gap-2'>
                                <div className='flex flex-col gap-2'>
                                    <Label className='font-bold'>Title</Label>
                                    <Input type='text' placeholder='Title' {...register(`fifthSection.items.${index}.title_ar`)} />
                                </div>

                                <div>
                            <Label className="text-sm font-bold">Description</Label>
                            <Controller name={`fifthSection.items.${index}.description_ar`} control={control} render={({ field }) => {
                                return <Textarea value={field.value} onChange={field.onChange} />
                            }} />
                        </div>

                            </div>

                            </div>

                        </div>
                    ))}

                    

                </div>
                <div className='flex justify-end mt-2'>
                        <Button type='button' addItem onClick={() => fifthSectionAppend({ title: "",title_ar: "",image:"", imageAlt:"",imageAlt_ar:"", description_ar: "",description:"" })}>Add Item</Button>
                    </div>
                </div>
                    

                </div>
                </AdminItemContainer> */}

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
            <div className={langTabs ? "hidden" : "col-span-2"}>
                <Button type="submit" className="cursor-pointer text-white text-[16px] w-full">
                    Submit
                </Button>
            </div>
        </form>
    );
};

export default MEPPage;
