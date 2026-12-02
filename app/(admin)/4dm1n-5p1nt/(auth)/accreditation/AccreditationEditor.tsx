"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose,
} from "@/components/ui/dialog";
import { MdDelete, MdEdit } from "react-icons/md";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileUploader } from "@/components/ui/file-uploader";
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
import { TbReorder } from "react-icons/tb";
import { closestCorners, DndContext, DragEndEvent } from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import AccreditationsCard from "./AccreditationCard";
import { toast } from "sonner";
import CategoryCard from "./CategoryCard";

interface AccreditationFormProps {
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

    pageSubTitle: string;
    pageSubTitle_ar: string;

    pageDescription: string;
    pageDescription_ar: string;
}

// Main (/4dm1n-5p1nt/accreditation): page content, second section and SEO.
// List (/4dm1n-5p1nt/accreditation/list): accreditations and categories, one tab each.
const AccreditationPage = ({ view = "main" }: { view?: "main" | "list" }) => {
    const [listTab, setListTab] = useState<"accreditations" | "category">("accreditations");
    const {
        register,
        handleSubmit,
        setValue,
        control,
        formState: { errors },
    } = useForm<AccreditationFormProps>();

    // English / Arabic tabs in the top bar (contexts/adminLangTab): one language column at a time; both stay
    // mounted (only hidden), so switching never loses typing and one Submit still saves both languages
    const { enabled: langTabs, lang, showErrors } = useAdminLangTab();
    const langColumn = (column: "en" | "ar", base: string) => `${base} ${langTabs && lang !== column ? "hidden" : ""}`;

    const [fileImage, setFileImage] = useState<string>("");
    const [fileImageAlt, setFileImageAlt] = useState<string>("");
    const [fileImageAlt_ar, setFileImageAlt_ar] = useState<string>("");
    const [title, setTitle] = useState<string>("");
    const [title_ar, setTitle_ar] = useState<string>("");
    const [file, setFile] = useState<string>("");

    const [category, setCategory] = useState("")
    const [category_ar, setCategory_ar] = useState("")
    const [selectedCategory, setSelectedCategory] = useState("")

    const [categoryList, setCategoryList] = useState<{ _id: string, name: string, name_ar: string, accreditations: { _id: string, title: string, title_ar: string }[] }[]>([])
    const [accreditationList, setAccreditationList] = useState<{ _id: string, fileImage: string, fileImageAlt: string, fileImageAlt_ar: string, title: string, title_ar: string, category: string, file: string }[]>([])

    const [toReorderCategory, setToReorderCategory] = useState<string>("")
    // Accreditations tab: search by title and filter by category (display only)
    const [accSearch, setAccSearch] = useState("")
    const [accCategoryFilter, setAccCategoryFilter] = useState("all")
    const accreditationsOf = (categoryId: string) => accreditationList.filter((a) => a.category === categoryId)
    // Add / Edit accreditation popup body (shared). Same state and setters as before; Save needs a title and a category.
    const canSaveAccreditation = !!title.trim() && !!selectedCategory
    const accreditationForm = (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                    <Label className="font-bold">Certificate Image</Label>
                    <ImageUploader contain value={fileImage} onChange={(url) => setFileImage(url)} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                        <Label className="font-bold">Alt Tag</Label>
                        <Input type="text" placeholder="Alt Tag" value={fileImageAlt} onChange={(e) => setFileImageAlt(e.target.value)} />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <Label className="font-bold">Alt Tag (Arabic)</Label>
                        <Input type="text" dir="rtl" placeholder="Alt Tag" value={fileImageAlt_ar} onChange={(e) => setFileImageAlt_ar(e.target.value)} />
                    </div>
                </div>
            </div>
            <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <Label className="font-bold">Title</Label>
                    <Input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label className="font-bold">Title (Arabic)</Label>
                    <Input type="text" dir="rtl" placeholder="Title" value={title_ar} onChange={(e) => setTitle_ar(e.target.value)} />
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label className="font-bold">Category</Label>
                    <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value)}>
                        <SelectTrigger className="w-full text-sm">
                            <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent className="bg-white max-h-[350px] overflow-y-scroll">
                            {categoryList.map((category) => (
                                <SelectItem key={category._id} value={category._id} className="hover:bg-gray-200">
                                    {category.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <Label className="font-bold">File (PDF)</Label>
                    <FileUploader value={file} onChange={(url) => setFile(url)} />
                </div>
            </div>
        </div>
    )
    const [reorderMode, setReorderMode] = useState(false)


    const handleAddAccreditation = async () => {
        try {
            const response = await fetch(`/api/admin/accreditation`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ fileImage, fileImageAlt, fileImageAlt_ar, title, title_ar, category: selectedCategory, file }),
            });
            if (response.ok) {
                const data = await response.json();
                alert(data.message);
                fetchAccreditaionData();
                // router.push("/4dm1n-5p1nt/commitment");
            }
        } catch {
        }
    };

    const handleUpdateAccreditation = async (id: string) => {
        try {
            const response = await fetch(`/api/admin/accreditation?id=${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ fileImage, fileImageAlt, fileImageAlt_ar, title, title_ar, category: selectedCategory, file }),
            });
            if (response.ok) {
                const data = await response.json();
                alert(data.message);
                fetchAccreditaionData();
                // router.push("/4dm1n-5p1nt/commitment");
            }
        } catch {
        }
    };


    const handleDeleteAccreditation = async (id: string) => {
        try {
            const response = await fetch(`/api/admin/accreditation?id=${id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
            });
            if (response.ok) {
                const data = await response.json();
                alert(data.message);
                fetchAccreditaionData();
                // router.push("/4dm1n-5p1nt/commitment");
            }
        } catch {
        }
    };



    const fetchAccreditaionData = async () => {
        try {
            const response = await fetch(`/api/admin/accreditation`);
            if (response.ok) {
                const data = await response.json();
                setValue("banner", data.data.banner);
                setValue("bannerAlt", data.data.bannerAlt);
                setValue("bannerAlt_ar", data.data.bannerAlt_ar);
                setValue("pageTitle", data.data.pageTitle);
                setValue("pageTitle_ar", data.data.pageTitle_ar);
                setValue("pageSubTitle", data.data.pageSubTitle);
                setValue("pageSubTitle_ar", data.data.pageSubTitle_ar);
                setValue("pageDescription", data.data.pageDescription);
                setValue("pageDescription_ar", data.data.pageDescription_ar);
                setValue("metaTitle", data.data.metaTitle);
                setValue("metaTitle_ar", data.data.metaTitle_ar);
                setValue("metaDescription", data.data.metaDescription);
                setValue("metaDescription_ar", data.data.metaDescription_ar);
                setValue("script", data.data.script ?? "");
                setValue("script_ar", data.data.script_ar ?? "");
                setAccreditationList(data.data.categories.flatMap((category: any) => category.accreditations));
            } else {
                const data = await response.json();
                alert(data.message);
            }
        } catch {
        }
    };


    const handleAddCategory = async () => {
        try {
            const response = await fetch("/api/admin/accreditation/category", {
                method: "POST",
                body: JSON.stringify({ name: category, name_ar: category_ar }),
            });
            if (response.ok) {
                const data = await response.json();
                setCategory("");
                setCategory_ar("");
                alert(data.message);
                handleFetchCategory();
            } else {
                const data = await response.json();
                alert(data.message);
            }
        } catch {
        }
    };


    const handleFetchCategory = async () => {
        try {
            const response = await fetch("/api/admin/accreditation/category");
            if (response.ok) {
                const data = await response.json();
                setCategoryList(data.data);
            } else {
                const data = await response.json();
                alert(data.message);
            }
        } catch {
        }
    };

    const handleEditCategory = async (id: string) => {
        try {
            const response = await fetch(`/api/admin/accreditation/category?id=${id}`, {
                method: "PATCH",
                body: JSON.stringify({ name: category, name_ar: category_ar }),
            });
            if (response.ok) {
                const data = await response.json();
                alert(data.message);
                handleFetchCategory();
                setCategory("");
                setCategory_ar("");
            } else {
                const data = await response.json();
                alert(data.message);
            }
        } catch {
        }
    };

    const handleDeleteCategory = async (id: string) => {
        try {
            const response = await fetch(`/api/admin/accreditation/category?id=${id}`, {
                method: "DELETE",
            });
            if (response.ok) {
                const data = await response.json();
                alert(data.message);
                handleFetchCategory();
            } else {
                const data = await response.json();
                alert(data.message);
            }
        } catch {
        }
    };

    const reorderArrayById = <T extends { _id: string }>(
        list: T[],
        activeId: string,
        overId: string
    ) => {
        const oldIndex = list.findIndex((item) => item._id === activeId);
        const newIndex = list.findIndex((item) => item._id === overId);

        return arrayMove(list, oldIndex, newIndex);
    };

    const handleDragEnd = (
        event: DragEndEvent,
        type: "categories" | "accreditations"
    ) => {
        const { active, over } = event;

        if (!over || active.id === over.id) return;

        if (type === "categories") {
            setCategoryList((prev) =>
                reorderArrayById(prev, active.id as string, over.id as string)
            );
        }

        if (type === "accreditations") {
            setCategoryList((prev) =>
                prev.map((category) => {
                    if (category._id !== toReorderCategory) return category;

                    return {
                        ...category,
                        accreditations: reorderArrayById(
                            category.accreditations,
                            active.id as string,
                            over.id as string
                        ),
                    };
                })
            );
        }
    };


    const confirmPosition = async (type: "categories" | "accreditations") => {
        if (type === "categories") {
            await fetch("/api/admin/accreditation/category/reorder", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    categories: categoryList,
                }),
            });
            setReorderMode(false)
        }

        if (type === "accreditations") {
            const currentCategory = categoryList.find(
                (item) => item._id === toReorderCategory
            );

            if (!currentCategory) return;

            await fetch("/api/admin/accreditation/reorder", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    categoryId: toReorderCategory,
                    accreditations: currentCategory.accreditations,
                }),
            });
        }

        toast.success("Order updated successfully");
    };



    useEffect(() => {
        fetchAccreditaionData();
        handleFetchCategory();
    }, []);

    return (
        <>
            {view === "main" && (
            <form id={LANG_TAB_FORM_ID} className={langTabs ? "grid grid-cols-1 gap-10" : "grid grid-cols-2 gap-10"} onSubmit={handleSubmit(handleAddAccreditation, showErrors)}>
                {/*English Version */}
                <div className={langColumn("en", "flex flex-col gap-5")}>
                    <AdminItemContainer>
                        <Label main>Page Content</Label>

                        <div className="p-5 rounded-md flex flex-col gap-5">
                            <div className="flex w-full gap-5">
                                <div className="w-full">
                                    <Label className="font-bold">Page Title</Label>
                                    <Input
                                        {...register("pageTitle", {
                                            required: "Page title is required",
                                        })}
                                    />
                                    <FormError error={errors.pageTitle?.message} />
                                </div>

                                <div className="w-full">
                                    <Label className="font-bold">Page Sub Title</Label>
                                    <Input
                                        {...register("pageSubTitle", {
                                            required: "Page sub title is required",
                                        })}
                                    />
                                    <FormError error={errors.pageSubTitle?.message} />
                                </div>
                            </div>

                            <div className="w-full">
                                <Label className="font-bold">Page Description</Label>
                                <Textarea
                                    {...register("pageDescription", {
                                        required: "Page description is required",
                                    })}
                                    placeholder="Description"
                                />
                                <FormError error={errors.pageDescription?.message} />
                            </div>
                        </div>
                    </AdminItemContainer>

                    {/* <AdminItemContainer>
                    <Label main>Second Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="grid grid-cols-1 gap-2">
                                <div>
                                    <Label className="font-bold">Items</Label>
                                    <div className="border p-2 rounded-md flex flex-col gap-5 mt-0.5">
                                        {secondSectionItems.map((field, index) => (
                                            <div key={field.id} className="grid grid-cols-2 gap-2 relative border-b pb-5">
                                                <div className="absolute top-2 right-2">
                                                    <RiDeleteBinLine
                                                        onClick={() => secondSectionRemove(index)}
                                                        className="cursor-pointer text-red-600"
                                                    />
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">FileName</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="FileName"
                                                            {...register(`secondSection.items.${index}.fileName`)}
                                                        />
                                                        <FormError
                                                            error={errors.secondSection?.items?.[index]?.fileName?.message}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">File Image</Label>
                                                    <Controller
                                                        name={`secondSection.items.${index}.fileImage`}
                                                        control={control}
                                                        rules={{ required: "File Image is required" }}
                                                        render={({ field }) => (
                                                            <ImageUploader value={field.value} onChange={field.onChange} />
                                                        )}
                                                    />
                                                    {errors.secondSection?.items?.[index]?.fileImage && (
                                                        <FormError
                                                            error={errors.secondSection?.items?.[index]?.fileImage?.message}
                                                        />
                                                    )}
                                                    <Label className="font-bold">File Image Alt Tag</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Alt Tag"
                                                        {...register(`secondSection.items.${index}.fileImageAlt`)}
                                                    />
                                                    <FormError
                                                        error={errors.secondSection?.items?.[index]?.fileImageAlt?.message}
                                                    />
                                                </div>
                                            </div>
                                        ))}

                                        <div className="flex justify-end">
                                            <Button
                                                type="button"
                                                className=""
                                                addItem
                                                onClick={() =>
                                                    secondSectionAppend({
                                                        fileName: "",
                                                        fileName_ar: "",
                                                        fileImage: "",
                                                        fileImageAlt: "",
                                                        fileImageAlt_ar: "",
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
                </AdminItemContainer> */}

                    <AdminItemContainer>
                        <Label main>SEO</Label>

                        <div className="p-5">
                            <div className="flex flex-col gap-2 mb-4">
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
                        <Label main>Page Content</Label>

                        <div className="p-5 rounded-md flex flex-col gap-5">
                            <div className="flex w-full gap-5">
                                <div className="w-full">
                                    <Label className="font-bold">Page Title</Label>
                                    <Input
                                        {...register("pageTitle_ar")}
                                    />
                                </div>

                                <div className="w-full">
                                    <Label className="font-bold">Page Sub Title</Label>
                                    <Input
                                        {...register("pageSubTitle_ar")}
                                    />
                                </div>
                            </div>

                            <div className="w-full">
                                <Label className="font-bold">Page Description</Label>
                                <Textarea
                                    {...register("pageDescription_ar")}
                                    placeholder="Description"
                                />
                            </div>
                        </div>
                    </AdminItemContainer>


                    {/* <AdminItemContainer>
                    <Label main>Second Section</Label>
                    <div className="p-5 rounded-md flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <div className="grid grid-cols-1 gap-2">
                                <div>
                                    <Label className="font-bold">Items</Label>
                                    <div className="border p-2 rounded-md flex flex-col gap-5 mt-0.5">
                                        {secondSectionItems.map((field, index) => (
                                            <div key={field.id} className="grid grid-cols-2 gap-2 relative border-b pb-5">
                                                <div className="absolute top-2 right-2">
                                                    <RiDeleteBinLine
                                                        onClick={() => secondSectionRemove(index)}
                                                        className="cursor-pointer text-red-600"
                                                    />
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex flex-col gap-2">
                                                        <Label className="font-bold">FileName</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="FileName"
                                                            {...register(`secondSection.items.${index}.fileName_ar`)}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex flex-col gap-2">
                                                    <Label className="font-bold">File Image</Label>
                                                    <Controller
                                                        name={`secondSection.items.${index}.fileImage`}
                                                        control={control}
                                                        rules={{ required: "File Image is required" }}
                                                        render={({ field }) => (
                                                            <ImageUploader value={field.value} onChange={field.onChange} />
                                                        )}
                                                    />
                                                    <FormError
                                                        error={errors.secondSection?.items?.[index]?.fileImage?.message}
                                                    />
                                                    <Label className="font-bold">File Image Alt Tag</Label>
                                                    <Input
                                                        type="text"
                                                        placeholder="Alt Tag"
                                                        {...register(`secondSection.items.${index}.fileImageAlt_ar`)}
                                                    />
                                                </div>
                                            </div>
                                        ))}

                                        <div className="flex justify-end">
                                            <Button
                                                type="button"
                                                className=""
                                                addItem
                                                onClick={() =>
                                                    secondSectionAppend({
                                                        fileName: "",
                                                        fileName_ar: "",
                                                        fileImage: "",
                                                        fileImageAlt: "",
                                                        fileImageAlt_ar: "",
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
                </AdminItemContainer> */}


                    <AdminItemContainer>
                        <Label main>SEO</Label>
                        <div className="p-5">
                            <div className="flex flex-col gap-2 mb-4">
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
            )}


            {view === "list" && (
            <div className="flex flex-col gap-5">
                {/* same segmented tabs as the News / Projects / Gallery pages */}
                <div role="tablist" className="shrink-0 inline-flex w-fit rounded-md border overflow-hidden">
                    {([
                        { key: "accreditations", label: "Accreditations", count: categoryList.reduce((n, c) => n + (c.accreditations?.length || 0), 0) },
                        { key: "category", label: "Category", count: categoryList.length },
                    ] as const).map((tab, index) => (
                        <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={listTab === tab.key}
                            onClick={() => setListTab(tab.key)}
                            className={`px-4 py-2 text-sm cursor-pointer ${index > 0 ? "border-l" : ""} ${
                                listTab === tab.key ? "bg-primary text-white" : "bg-white"
                            }`}
                        >
                            {tab.label}
                            <span className={`ms-1.5 text-xs ${listTab === tab.key ? "text-white/70" : "text-black/40"}`}>
                                {tab.count}
                            </span>
                        </button>
                    ))}
                </div>
                <div>
                <div className={`flex flex-col gap-2 h-[calc(100vh-158px)] ${listTab === "category" ? "" : "hidden"}`}>
                    <div className="h-full w-full p-5 shadow-md border-black/20 rounded-md overflow-y-hidden bg-white">
                        <div className="flex justify-between border-b-2 border-black/20 pb-2">
                            <Label className="text-sm font-bold">Category</Label>
                            <div className="flex gap-2">
                                <Button type="button" className={`text-white text-[16px] ${reorderMode ? "bg-yellow-700" : "bg-green-700"}`} onClick={() => reorderMode ? confirmPosition("categories") : setReorderMode(!reorderMode)}>{reorderMode ? "Done" : "Reorder"}</Button>
                                <Dialog>
                                    <DialogTrigger
                                        className="bg-black text-white px-2 py-1 rounded-md"
                                        onClick={() => {
                                            setCategory("");
                                            setCategory_ar("");
                                        }}
                                        disabled={reorderMode}
                                    >
                                        Add Category
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Add Category</DialogTitle>
                                            <DialogDescription>
                                                <Label>Category Name (English)</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Category Name"
                                                    value={category}
                                                    onChange={(e) => setCategory(e.target.value)}
                                                />

                                                <Label>Category Name (Arabic)</Label>
                                                <Input
                                                    type="text"
                                                    placeholder="Category Name"
                                                    value={category_ar}
                                                    onChange={(e) => setCategory_ar(e.target.value)}
                                                />
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogClose
                                            className="bg-black text-white px-2 py-1 rounded-md"
                                            onClick={handleAddCategory}
                                        >
                                            Save
                                        </DialogClose>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>
                        <div className="mt-2 flex flex-col gap-2 overflow-y-scroll h-[90%]">
                            {reorderMode &&

                                <DndContext
                                    collisionDetection={closestCorners}
                                    onDragEnd={(event) => handleDragEnd(event, "categories")}
                                >
                                    <SortableContext items={categoryList.map((item) => item._id)} strategy={verticalListSortingStrategy}>
                                        {categoryList?.map((item, index) => (
                                            <CategoryCard key={index} title={item.name} id={item._id} />
                                        ))}
                                    </SortableContext>
                                </DndContext>

                            }

                            {!reorderMode && categoryList.map((item) => (
                                <div
                                    className="flex items-center gap-4 rounded-lg border border-slate-200 bg-slate-50/70 p-3 transition-colors hover:border-primary/30"
                                    key={item._id}
                                >
                                    {/* first few certificates of the category */}
                                    <div className="flex shrink-0 -space-x-3">
                                        {accreditationsOf(item._id).slice(0, 4).map((a) => (
                                            <span key={a._id} className="relative h-12 w-12 overflow-hidden rounded-md border-2 border-white bg-white shadow-sm">
                                                {a.fileImage && <Image src={a.fileImage} alt="" fill sizes="48px" className="object-contain p-0.5" />}
                                            </span>
                                        ))}
                                        {accreditationsOf(item._id).length === 0 && (
                                            <span className="flex h-12 w-12 items-center justify-center rounded-md border border-dashed border-slate-300 text-[10px] text-slate-400">
                                                Empty
                                            </span>
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate font-medium text-slate-900">{item.name}</p>
                                        <p className="truncate text-xs text-slate-500">
                                            {accreditationsOf(item._id).length} {accreditationsOf(item._id).length === 1 ? "accreditation" : "accreditations"}
                                            {item.name_ar ? ` · ${item.name_ar}` : ""}
                                        </p>
                                    </div>
                                    <div
                                        className="flex shrink-0 items-center gap-4 [&_svg]:h-5 [&_svg]:w-5 [&_svg]:cursor-pointer [&_svg]:text-slate-500 [&_svg:hover]:text-primary"
                                        title="Reorder accreditations · Edit · Delete"
                                    >

                                        {/* reorder sheet for certificates inside*/}
                                        <Sheet>
                                            <SheetTrigger asChild>
                                                <TbReorder onClick={() => setToReorderCategory(item._id)} />
                                            </SheetTrigger>
                                            <SheetContent>
                                                <SheetHeader>
                                                    <SheetTitle>Reorder Accreditations</SheetTitle>
                                                    <SheetDescription>
                                                        Reorder items here. Click save when you&apos;re done.
                                                    </SheetDescription>
                                                </SheetHeader>
                                                <div className="grid flex-1  gap-3 px-4">
                                                    {
                                                        <div className="mt-2 flex flex-col gap-2 overflow-y-scroll h-full">
                                                            <DndContext
                                                                collisionDetection={closestCorners}
                                                                onDragEnd={(event) => handleDragEnd(event, "accreditations")}
                                                            >
                                                                <SortableContext
                                                                    items={categoryList.find((item) => item._id === toReorderCategory)?.accreditations?.map((item) => item._id) || []}
                                                                    strategy={verticalListSortingStrategy}
                                                                >
                                                                    {categoryList.find((item) => item._id === toReorderCategory)?.accreditations?.map((item) => (
                                                                        <AccreditationsCard key={item._id} title={item.title} id={item._id} />
                                                                    ))}
                                                                </SortableContext>
                                                            </DndContext>
                                                        </div>
                                                    }

                                                </div>
                                                <SheetFooter>
                                                    {/* <Button type="submit">Save changes</Button> */}
                                                    <SheetClose asChild>
                                                        <Button variant="outline" className="bg-primary text-white" onClick={() => confirmPosition("accreditations")}>Save Order</Button>
                                                    </SheetClose>
                                                </SheetFooter>
                                            </SheetContent>
                                        </Sheet>

                                        <Dialog>
                                            <DialogTrigger
                                                onClick={() => {
                                                    setCategory(item.name);
                                                    setCategory_ar(item.name_ar);
                                                }}
                                            >
                                                <MdEdit className="cursor-pointer" />
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader>
                                                    <DialogTitle>Edit Category</DialogTitle>
                                                    <DialogDescription>
                                                        <Label>Category Name (English)</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Category Name"
                                                            value={category}
                                                            onChange={(e) => setCategory(e.target.value)}
                                                        />

                                                        <Label>Category Name (Arabic)</Label>
                                                        <Input
                                                            type="text"
                                                            placeholder="Category Name"
                                                            value={category_ar}
                                                            onChange={(e) => setCategory_ar(e.target.value)}
                                                        />
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <DialogClose
                                                    className="bg-black text-white px-2 py-1 rounded-md"
                                                    onClick={() => handleEditCategory(item._id)}
                                                >
                                                    Save
                                                </DialogClose>
                                            </DialogContent>
                                        </Dialog>

                                        <Dialog>
                                            <DialogTrigger>
                                                <MdDelete className="cursor-pointer" />
                                            </DialogTrigger>
                                            <DialogContent>
                                                <DialogHeader>
                                                    <DialogTitle>Delete the category &quot;{item.name}&quot;?</DialogTitle>
                                                    <DialogDescription>
                                                        {accreditationsOf(item._id).length > 0
                                                            ? `Its ${accreditationsOf(item._id).length} ${accreditationsOf(item._id).length === 1 ? "accreditation is" : "accreditations are"} deleted with it. This cannot be undone.`
                                                            : "This cannot be undone."}
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="flex gap-2">
                                                    <DialogClose className="bg-black text-white px-2 py-1 rounded-md">
                                                        No
                                                    </DialogClose>
                                                    <DialogClose
                                                        className="bg-red-600 text-white px-2 py-1 rounded-md"
                                                        onClick={() => handleDeleteCategory(item._id)}
                                                    >
                                                        Yes, delete
                                                    </DialogClose>
                                                </div>
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* <div className="h-1/2 w-full p-5 shadow-md border-gray-300 rounded-md overflow-y-hidden bg-white">
            <div className="flex justify-between border-b-2 pb-2">
              <Label className="text-sm font-bold">Country</Label>
              <Dialog>
                <DialogTrigger className="bg-black text-white px-2 py-1 rounded-md" onClick={() => {setCountry("");setCountryAr("")}}>Add Country</DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Country</DialogTitle>
                    <DialogDescription>
                      <Label>Country Name (English)</Label>
                      <Input type="text" placeholder="Country Name" value={country} onChange={(e) => setCountry(e.target.value)} />

                      <Label>Country Name (Arabic)</Label>
                      <Input type="text" placeholder="Country Name" value={country_ar} onChange={(e) => setCountryAr(e.target.value)} />


                    </DialogDescription>
                  </DialogHeader>
                  <DialogClose className="bg-black text-white px-2 py-1 rounded-md" onClick={handleAddCountry}>Save</DialogClose>
                </DialogContent>

              </Dialog>
            </div>
            <div className="h-full">

              <div className="mt-2 flex flex-col gap-2 overflow-y-scroll h-[80%]">
                {countryList.map((item) => (
                  <div className="flex justify-between border p-2 items-center rounded-md shadow-md hover:shadow-lg transition-all duration-300" key={item._id}>
                    <div className="text-[16px]">
                      {item.name}
                    </div>
                    <div className="flex gap-5">
                      <Dialog>
                        <DialogTrigger onClick={() => { setCountry(item.name);setCountryAr(item.name_ar)}}><MdEdit /></DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Edit Country</DialogTitle>
                            <DialogDescription>
                              <Label>Country Name (English)</Label>
                              <Input type="text" placeholder="Country Name" value={country} onChange={(e) => setCountry(e.target.value)} />

                              <Label>Country Name (Arabic)</Label>
                              <Input type="text" placeholder="Country Name" value={country_ar} onChange={(e) => setCountryAr(e.target.value)} />


                            </DialogDescription>
                          </DialogHeader>
                          <DialogClose className="bg-black text-white px-2 py-1 rounded-md" onClick={() => handleEditCountry(item._id)}>Save</DialogClose>
                        </DialogContent>

                      </Dialog>



                      <Dialog>
                        <DialogTrigger><MdDelete /></DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Are you sure?</DialogTitle>
                          </DialogHeader>
                          <div className="flex gap-2">
                            <DialogClose className="bg-black text-white px-2 py-1 rounded-md">No</DialogClose>
                            <DialogClose className="bg-black text-white px-2 py-1 rounded-md" onClick={() => handleDeleteCountry(item._id)}>Yes</DialogClose>
                          </div>

                        </DialogContent>

                      </Dialog>

                    </div>
                  </div>
                ))}

              </div>

            </div>
          </div> */}
                </div>

                <div className={`h-[calc(100vh-158px)] w-full p-5 shadow-md border-black/20 rounded-md overflow-y-hidden bg-white ${listTab === "accreditations" ? "" : "hidden"}`}>
                    <div className="border-b-2 border-black/20 pb-3">
                        <div className="flex justify-between items-center">
                            {/* LEFT: Title */}
                            <Label className="text-sm font-bold">Accreditations</Label>

                            {/* RIGHT: Controls */}
                            <div className="flex items-center gap-3">
                                <Input
                                    type="search"
                                    placeholder="Search accreditations"
                                    value={accSearch}
                                    onChange={(e) => setAccSearch(e.target.value)}
                                    className="h-9 w-56"
                                />
                                <Select value={accCategoryFilter} onValueChange={setAccCategoryFilter}>
                                    <SelectTrigger className="h-9 w-[200px] text-sm">
                                        <SelectValue placeholder="All categories" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-white max-h-[350px] overflow-y-scroll">
                                        <SelectItem value="all" className="hover:bg-gray-200">All categories</SelectItem>
                                        {categoryList.map((category) => (
                                            <SelectItem key={category._id} value={category._id} className="hover:bg-gray-200">
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Dialog>
                                    <DialogTrigger
                                        className="bg-black text-white px-2 py-1 rounded-md"
                                        onClick={() => {
                                            setFileImage("");
                                            setFileImageAlt("");
                                            setFileImageAlt_ar("");
                                            setTitle("");
                                            setTitle_ar("");
                                            setSelectedCategory("");
                                            setFile("")
                                        }}
                                        disabled={reorderMode}
                                    >
                                        Add Accreditation
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
                                        <DialogHeader>
                                            <DialogTitle>Add Accreditation</DialogTitle>
                                            <DialogDescription>Shown on the website under its category. Title and category are required.</DialogDescription>
                                        </DialogHeader>
                                        {accreditationForm}
                                        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                                            <DialogClose className="cursor-pointer rounded-md border border-slate-200 px-4 py-2 text-sm hover:bg-slate-50">Cancel</DialogClose>
                                            <DialogClose
                                                disabled={!canSaveAccreditation}
                                                className="cursor-pointer rounded-md bg-primary px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-40"
                                                onClick={() => handleAddAccreditation()}
                                            >
                                                Save
                                            </DialogClose>
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>
                    </div>


                    {(() => {
                        // display only: filter by category / search, then group in the website's category order
                        const query = accSearch.trim().toLowerCase();
                        const visible = accreditationList.filter(
                            (item) =>
                                (accCategoryFilter === "all" || item.category === accCategoryFilter) &&
                                (!query || item.title?.toLowerCase().includes(query) || item.title_ar?.includes(accSearch.trim()))
                        );
                        const groups = [
                            ...categoryList.map((category) => ({
                                id: category._id,
                                name: category.name,
                                items: visible.filter((item) => item.category === category._id),
                            })),
                            {
                                id: "unknown",
                                name: "Unknown Category",
                                items: visible.filter((item) => !categoryList.some((category) => category._id === item.category)),
                            },
                        ].filter((group) => group.items.length > 0);
                        return (
                            <div className="mt-3 flex h-[88%] flex-col gap-6 overflow-y-auto pe-1">
                                {groups.length === 0 && (
                                    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-4 py-8 text-center text-sm text-slate-500">
                                        {accreditationList.length === 0 ? "No accreditations yet. Use “Add Accreditation” to add the first one." : "No accreditations match the search."}
                                    </div>
                                )}
                                {groups.map((group) => (
                                    <section key={group.id} className="flex flex-col gap-3">
                                        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                                            {group.name}
                                            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{group.items.length}</span>
                                        </h3>
                                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-4">
                                            {group.items.map((item) => (
                                                <div key={item._id} className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-slate-50/70 transition-colors hover:border-primary/30">
                                                    <div className="relative aspect-[4/3] bg-white">
                                                        {item.fileImage ? (
                                                            <Image src={item.fileImage} alt={item.fileImageAlt || item.title} fill sizes="300px" className="object-contain p-3" />
                                                        ) : (
                                                            <span className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">No image</span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-start justify-between gap-2 border-t border-slate-200 p-3">
                                                        <div className="min-w-0">
                                                            <p className="line-clamp-2 text-sm font-medium text-slate-900">{item.title}</p>
                                                            {item.file ? (
                                                                <a href={item.file} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline">
                                                                    View file
                                                                </a>
                                                            ) : (
                                                                <span className="text-xs text-red-500">No file attached</span>
                                                            )}
                                                        </div>
                                                        <div className="flex shrink-0 items-center gap-3 [&_svg]:h-5 [&_svg]:w-5 [&_svg]:cursor-pointer [&_svg]:text-slate-500 [&_svg:hover]:text-primary">
                                    <Dialog>
                                        <DialogTrigger
                                        >
                                            <MdEdit onClick={() => { setFileImage(item.fileImage); setFileImageAlt(item.fileImageAlt); setFileImageAlt_ar(item.fileImageAlt_ar); setTitle(item.title); setTitle_ar(item.title_ar); setSelectedCategory(item.category); setFile(item.file) }} />
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
                                        <DialogHeader>
                                            <DialogTitle>Edit Accreditation</DialogTitle>
                                            <DialogDescription>Shown on the website under its category. Title and category are required.</DialogDescription>
                                        </DialogHeader>
                                        {accreditationForm}
                                        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
                                            <DialogClose className="cursor-pointer rounded-md border border-slate-200 px-4 py-2 text-sm hover:bg-slate-50">Cancel</DialogClose>
                                            <DialogClose
                                                disabled={!canSaveAccreditation}
                                                className="cursor-pointer rounded-md bg-primary px-4 py-2 text-sm text-white disabled:cursor-not-allowed disabled:opacity-40"
                                                onClick={() => handleUpdateAccreditation(item._id)}
                                            >
                                                Save
                                            </DialogClose>
                                        </div>
                                    </DialogContent>
                                    </Dialog>
                                                            {/* delete asks first (it used to delete on the first click) */}
                                                            <Dialog>
                                                                <DialogTrigger title="Delete">
                                                                    <MdDelete />
                                                                </DialogTrigger>
                                                                <DialogContent>
                                                                    <DialogHeader>
                                                                        <DialogTitle>Delete &quot;{item.title}&quot;?</DialogTitle>
                                                                        <DialogDescription>It is removed from the website. This cannot be undone.</DialogDescription>
                                                                    </DialogHeader>
                                                                    <div className="flex gap-2">
                                                                        <DialogClose className="bg-black text-white px-2 py-1 rounded-md">No</DialogClose>
                                                                        <DialogClose
                                                                            className="bg-red-600 text-white px-2 py-1 rounded-md"
                                                                            onClick={() => handleDeleteAccreditation(item._id)}
                                                                        >
                                                                            Yes, delete
                                                                        </DialogClose>
                                                                    </div>
                                                                </DialogContent>
                                                            </Dialog>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                ))}
                            </div>
                        );
                    })()}

                </div>
                </div>
            </div>
            )}

        </>
    );
};

export default AccreditationPage;
