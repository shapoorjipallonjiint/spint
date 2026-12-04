"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import useIsPreferredLanguageArabic from "@/lib/getPreferredLanguage";
import H2Title from "../../../common/H2Title";
import { detailsTabsData } from "../data";
import { moveUp } from "../../../motionVarients";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";


import { withNormalSpaces } from "@/lib/withNormalSpaces";
import { hasServiceContent } from "../serviceContent";
import { useServiceVisibility } from "@/contexts/serviceVisibility";
import type { ServiceSlug } from "@/lib/serviceRegistry";
const MotionImage = motion.create(Image);
const MEP_SLUG: ServiceSlug = "mep";
const MOBILE_ACCORDION_DURATION = 450;

type WorkSection = {
  title: string;
  description: string | never[];
};

type ScopeItem = {
  title: string;
  description: string;
};

type Service = {
  service: {
    serviceId: string;
    hidden?: boolean;
    serviceName: string;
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
    items: {
      title: string;
      description: string;
    }[]
    images: {
      url: string;
    }[]
  }[]
}

type DetailsTabItem = {
  title: string;
  type?: string;
  subtitle?: string;
  description?: string;
  scopeTitle?: string;
  accordionTitle?: string;
  scopeDescription?: string;
  scopeItems?: ScopeItem[];
  workSections?: WorkSection[];
  images?: string[];
  serviceName: string;
  // fixed service slug ("mep", "engineering-construction", ...); stays the same when the display name is edited
  serviceSlug?: string;
};

type DetailsTabProps = {
  defaultOpenTitle?: string;
  data: Service
};

const DetailsTab = ({ defaultOpenTitle = "Electrical", data }: DetailsTabProps) => {

  const isArabic = useIsPreferredLanguageArabic();
  const sectionRef = useRef<HTMLElement | null>(null);
  const mobileTabRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mobilePanelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mobileScrollFrame = useRef<number | null>(null);
  // only services with some content get a tab (an empty service would show an empty tab)
  // services hidden in admin (Services > Main) don't get a tab, the rest follow the admin order
  const { isHiddenServiceId, sortByServiceId, serviceIdSlugs } = useServiceVisibility();
  const visibleServices = sortByServiceId(
    data.service.filter((s) => hasServiceContent(s) && !s?.hidden && !isHiddenServiceId(s?.serviceId)),
    (s) => s?.serviceId
  );
  const tabs: DetailsTabItem[] = visibleServices.map((s) => {
    // services are identified by their fixed slug (from the service document's `link`), not by name,
    // so renaming a service in the admin doesn't change how its tab renders
    const serviceSlug = serviceIdSlugs[String(s?.serviceId)];
    // MEP shows the accordion unless admin switched it to the "list" (title + description) layout;
    // projects saved before the toggle existed have no value and stay on the accordion.
    const isMEP = serviceSlug === MEP_SLUG && s.mepDisplayType !== "list";

    return {
      title: s.serviceName,
      serviceName: s.serviceName,
      serviceSlug,

      type: isMEP ? "accordion" : "default",

      subtitle: s.firstSection.title,
      description: s.firstSection.description,

      // 👉 NON-MEP (normal scope UI)
      scopeTitle: s.secondSection.title,
      accordionTitle: isMEP ? s.accordionTitle?.trim() || undefined : undefined,
      scopeDescription: !isMEP
        ? s.secondSection.description
        : undefined,

      // 👉 MEP FIX (convert items → workSections)
      workSections: isMEP
        ? s.items?.map((item) => ({
          title: item.title,
          description: item.description
            ? item.description // convert string → array
            : [],
        }))
        : undefined,

      images: s.images?.map((img) => img.url) || [],
    };
  });
  const fillTabs = tabs.length === 4;
  const [activeTab, setActiveTab] = useState(
    visibleServices?.[0]?.serviceName || ""
  );
  const [direction, setDirection] = useState(1);
  // mobile opens the same service as desktop: the first one in the admin order (or the ?service= one, below)
  const [openMobileTab, setOpenMobileTab] = useState(0);
  // desktop hover opens a row after a short delay, so passing the cursor over rows
  // (which shift while one expands) doesn't open each of them in turn
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearHoverTimer = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
  };
  const openSectionOnHover = (index: number) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    clearHoverTimer();
    hoverTimer.current = setTimeout(() => setOpenSection(index), 150);
  };
  useEffect(() => clearHoverTimer, []);
  // click/Enter toggles a row: opens a closed one, closes the open one (-1 = all closed)
  const toggleSection = (index: number) => {
    clearHoverTimer();
    setOpenSection((current) => (current === index ? -1 : index));
  };
  const [openSection, setOpenSection] = useState(() => {
    const mepTab = tabs.find((tab) => tab.serviceSlug === MEP_SLUG)
    const defaultIndex = (mepTab?.workSections ?? []).findIndex(
      (section) => section.title === defaultOpenTitle
    );

    return defaultIndex >= 0 ? defaultIndex : 1;
  });
  const [activeImage, setActiveImage] = useState(0);
  // the slide shown before the current one - kept visible underneath while the new slide fades in
  const lastImageRef = useRef(activeImage);
  const prevImageRef = useRef<number | null>(null);
  if (lastImageRef.current !== activeImage) {
    prevImageRef.current = lastImageRef.current;
    lastImageRef.current = activeImage;
  }
  // coming from a service page (?service=<slug>, added by its Featured Projects slider): open that service's tab
  // (desktop tab + mobile accordion). Unknown slug or a service this project doesn't show: default tab stays.
  // Read from window after mount so the page stays statically rendered.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("service");
    if (!slug) return;
    const index = visibleServices.findIndex((s) => serviceIdSlugs[String(s?.serviceId)] === slug);
    if (index < 0) return;
    setActiveTab(visibleServices[index].serviceName);
    setOpenMobileTab(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // true while the desktop tab bar overflows (Swiper unlocked), so the tabs show the grab cursor
  const [tabsScrollable, setTabsScrollable] = useState(false);
  const tabsSwiperRef = useRef<SwiperType | null>(null);

  // the active tab is bolder (wider) than the rest, so tab widths change on every switch: re-measure the bar,
  // then bring the new tab fully into view. Also re-measure once the web font loads (fallback font is wider).
  useEffect(() => {
    tabsSwiperRef.current?.update();
    revealTab(tabs.findIndex((tab) => tab.serviceName === activeTab));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);
  useEffect(() => {
    document.fonts?.ready.then(() => tabsSwiperRef.current?.update());
  }, []);

  // slide the tab bar just enough to bring a (partly hidden) tab fully into view
  const revealTab = (index: number) => {
    const swiper = tabsSwiperRef.current;
    if (!swiper || swiper.destroyed || swiper.isLocked || index < 0) return;
    const { slidesGrid, slidesSizesGrid, snapGrid, width: size } = swiper;
    const start = slidesGrid[index];
    const end = start + slidesSizesGrid[index];
    const current = snapGrid[swiper.snapIndex] ?? 0;
    const maxSnap = snapGrid[snapGrid.length - 1];

    if (start < current) {
      swiper.slideTo(index);
    } else if (end > current + size) {
      // first position where the tab's end edge is inside the bar (the last one stops at the bar's end)
      const target = slidesGrid.findIndex((offset) => Math.min(offset, maxSnap) >= end - size - 1);
      swiper.slideTo(target >= 0 ? target : slidesGrid.length - 1);
    }
  };
  const activeTabData =
    tabs.find((tab) => tab.serviceName === activeTab) ?? tabs[0];
  const activeImages = activeTabData?.images ?? [];

  const { scrollYProgress: shapeProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const shapeY = useTransform(shapeProgress, [0, 1], [-200, 200]);

  const showPreviousImage = () => {
    if (!activeImages.length) return;

    setDirection(-1);
    setActiveImage((current) =>
      current === 0 ? activeImages.length - 1 : current - 1
    );
  };

  const showNextImage = () => {
    if (!activeImages.length) return;

    setDirection(1);
    setActiveImage((current) =>
      current === activeImages.length - 1 ? 0 : current + 1
    );
  };

  useEffect(() => {
    if (activeImages.length < 2) return; // nothing to cycle through

    const interval = setInterval(() => {
      setDirection(1); // always forward
      setActiveImage((current) =>
        current === activeImages.length - 1 ? 0 : current + 1
      );
    }, 4000);

    return () => clearInterval(interval);
    // activeImage restarts the timer on every change, so a nav click gets a full 4s before autoplay moves on
  }, [activeImages, activeImage]);

  const renderAccordionContent = (section: WorkSection) => {
    // if (!section.items.length) return null;
    return (
      <div className="grid md:grid-cols-2 gap-x-12 gap-y-2 pb-1 lg:pt-2 text-justify [&_li]:text-start mep-tab-description-project-details" dangerouslySetInnerHTML={{ __html: withNormalSpaces(section.description) }}>
        {/* <div dangerouslySetInnerHTML={{ __html: section.description }}></div> */}
        {/* {section.items.map((item) => (
          <div
            key={item}
            className="flex gap-3 text-13 lg:text-14 text-paragraph font-light"
          >
            <span className="mt-[8px] w-[5px] h-[5px] bg-[#39aef0] shrink-0" />
            <span>{item}</span>
          </div>
        ))} */}
      </div>
    );
  };

  const handleTabChange = (tab: DetailsTabItem) => {
    setActiveTab(tab.serviceName);
    setActiveImage(0);

    if (tab.type === "accordion") {
      const defaultIndex = (tab.workSections ?? []).findIndex(
        (section) => section.title === defaultOpenTitle
      );

      setOpenSection(defaultIndex >= 0 ? defaultIndex : 1);
    }
  };

  // 👉 New mobile tab handler with synced scroll



  const handleMobileTabChange = (tab: DetailsTabItem, index: number) => {
    const direction = index < openMobileTab ? "up" : "down";

    setOpenMobileTab(index);
    handleTabChange(tab);

    // ⏱ Wait for animation to complete
    setTimeout(() => {
      const row = mobileTabRefs.current[index];
      const panel = mobilePanelRefs.current[index];

      // 👉 Always scroll to ROW (more stable UX)
      const target = row;

      if (!target) return;

      animateWindowScrollToElement(target, 500);
    }, MOBILE_ACCORDION_DURATION); // match animation duration
  };

  const animateWindowScrollToElement = (
    element: HTMLElement,
    duration: number
  ) => {
    if (mobileScrollFrame.current) {
      cancelAnimationFrame(mobileScrollFrame.current);
    }

    const topOffset = 90;
    const startY = window.scrollY;
    const targetY =
      window.scrollY + element.getBoundingClientRect().top - topOffset;
    const distance = targetY - startY;
    let startTime: number | null = null;

    const easeInOut = (value: number) =>
      value < 0.5
        ? 4 * value * value * value
        : 1 - Math.pow(-2 * value + 2, 3) / 2;

    const step = (time: number) => {
      startTime ??= time;
      const progress = Math.min((time - startTime) / duration, 1);
      window.scrollTo(0, startY + distance * easeInOut(progress));

      if (progress < 1) {
        mobileScrollFrame.current = requestAnimationFrame(step);
      }
    };

    mobileScrollFrame.current = requestAnimationFrame(step);
  };

  const renderScopeContent = (tab: DetailsTabItem) => (
    <motion.div key={tab.title} initial="hidden" whileInView="show" viewport={{ amount: 0.2, once: true }} >
      {/* <motion.h2 variants={moveUp(0)}  className="text-38 xl:text-50 3xl:text-60 font-light leading-[1.166666666666667] text-black mb-4" >
        {tab.title}
      </motion.h2> */}

      {tab.subtitle && (
        <motion.p variants={moveUp(0.1)} className="text-40 font-light leading-[1.25] text-black mb-3 md:mb-6 3xl:mb-[30px]">
          {tab.subtitle}
        </motion.p>
      )}

      {tab.description && (
        <motion.p variants={moveUp(0.2)}
          className="text-16 xl:text-19 text-paragraph font-light leading-[1.55] text-justify mb-8 xl:mb-12 max-w-[110ch]"
        >
          {tab.description}
        </motion.p>
      )}

      {tab.scopeTitle && (
        <motion.h3 variants={moveUp(0.3)} className="text-40 font-light leading-[1.25] text-black mb-3 md:mb-6 3xl:mb-[30px]" >
          {tab.scopeTitle}
        </motion.h3>
      )}

      {/* <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 xl:gap-x-10 gap-y-8 xl:gap-y-12 2xl:gap-y-60px 2xl:gap-x-30px">
        {(tab.scopeItems ?? []).map((item, index) => (
          <motion.div key={item.title} variants={moveUp(0.35 + index * 0.08)}>
            <h4 className="text-29 font-light text-black leading-[1.344827586206897] pb-3 border-b border-black/15 mb-4">
              {item.title}
            </h4>
            <p className="text-15 xl:text-17 text-paragraph font-light leading-[1.55]">
              {item.description}
            </p>
          </motion.div>
        ))}
      </div> */}
      <motion.div variants={moveUp(0.35 + 1 * 0.08)} dangerouslySetInnerHTML={{ __html: withNormalSpaces(tab.scopeDescription) }}
        // same text style as the first paragraph (tab.description) above
        className="project-services-secondsection-description text-16 xl:text-19 text-paragraph font-light leading-[1.55] text-justify [&_li]:text-start max-w-[110ch]">

      </motion.div>
      {/* <ul>
        {(tab.scopeItems ?? []).map((item, index) => (
          <motion.li key={item.title} variants={moveUp(0.35 + index * 0.08)}
            className="text-19 text-paragraph font-light 2xl:leading-[1.2] flex md:items-center gap-1 md:gap-3 mb-3 xl:mb-4">
            <span className="w-[7px] h-[7px] bg-secondary block shrink-0 mt-[6px] md:mt-0 ">
            </span><span><span className="font-bold">{item.title}:</span> {item.description}</span>
          </motion.li>
        ))}
      </ul> */}
    </motion.div>
  );

  const renderTabContent = (tab: DetailsTabItem) =>
    tab.type === "accordion" ? (
      <>
        {/* <H2Title titleText={`${tab.title} Work`} titleColor="" marginClass="mb-4 lg:mb-5" maxW="" /> */}
        {tab.accordionTitle && (
          <motion.h3 variants={moveUp(0.05)} initial="hidden" whileInView="show" viewport={{ amount: 0.2, once: true }}
            className="text-40 font-light leading-[1.25] text-black mb-3 md:mb-6 3xl:mb-[30px]">
            {tab.accordionTitle}
          </motion.h3>
        )}

        <motion.div variants={moveUp(0.1)} initial="hidden" whileInView="show" viewport={{ amount: 0.2, once: true }} className={`border-black/20 ${tab.accordionTitle ? "border-t" : ""}`} >
          {(tab.workSections ?? []).map((section, index, sections) => {
            // a single row is always open (nothing to switch between): no toggling and no arrow
            const isSingle = sections.length === 1;
            const isOpen = isSingle || openSection === index;

            return (
              <div
                key={section.title}
                role={isSingle ? undefined : "button"}
                tabIndex={isSingle ? undefined : 0}
                onClick={(event) => {
                  if (isSingle) return;
                  // taps inside the open content (e.g. while reading the list) don't close the row
                  if (isOpen && (event.target as HTMLElement).closest("[data-section-content]")) return;
                  toggleSection(index);
                }}
                onMouseEnter={() => !isSingle && openSectionOnHover(index)}
                onMouseLeave={clearHoverTimer}
                onKeyDown={(event) => {
                  if (isSingle) return;
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggleSection(index);
                  }
                }}
                className={`group grid lg:grid-cols-[1.2fr_2.4fr_auto] gap-x-8 xl:gap-x-12 py-4 lg:py-6 xl:py-7 ${isSingle ? "" : "cursor-pointer"} border-b border-black/20 max-lg:last:border-b-0 transition-all duration-300 ${isOpen ? "items-start" : "items-center"
                  }`}
              >
                <div className="flex justify-between items-center text-start">
                  <span
                    className={`text-22 md:text-24 xl:text-29 text-paragraph group-hover:text-black 
                      transition-all ease-in-out duration-500 group-hover:font-bold ${isOpen ? "font-bold text-black" : "font-[300] "
                      } ${isOpen ? "mb-3 lg:mb-0" : ""}`}
                  >
                    {section.title}
                  </span>
                  <span
                    className={`${isSingle ? "hidden" : "flex lg:hidden"} w-[35px] h-[35px] rounded-full border border-black/20 justify-center items-center transition-transform duration-500 ${isOpen ? "rotate-180" : ""
                      }`}
                  >
                    <Image src="/assets/images/about-us/toparrow.svg" width={14} height={14} alt="arrow" />
                  </span>
                </div>

                <div className="overflow-hidden">
                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        key="content"
                        data-section-content
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          height: {
                            duration: 0.5,
                            ease: [0.4, 0, 0.2, 1],
                          },
                          opacity: { duration: 0.25 },
                        }}
                        className="overflow-hidden"
                      >
                        <motion.div initial="hidden" animate="show" variants={moveUp(0.05)} >
                          {renderAccordionContent(section)}
                        </motion.div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>

                <div className={`hidden ${isSingle ? "" : "lg:flex"} w-[35px] h-[35px] xl:w-[50px] xl:h-[50px] rounded-full border border-black/20 justify-center items-center transition-transform duration-500 justify-self-end ${isOpen ? "" : "rotate-180" }`} >
                  <Image src="/assets/images/about-us/arrow-top1.svg" width={20} height={20} alt="arrow" className="w-3 h-3 xl:w-[16px] xl:h-[16px]" />
                </div>
              </div>
            );
          })}
        </motion.div>
      </>
    ) : (
      renderScopeContent(tab)
    );

  const renderTabImage = (tab: DetailsTabItem) => {
    const images = tab.images ?? [];

    return images.length ? (
      <div className="relative mt-8 lg:mt-15 overflow-hidden aspect-[1207/600] max-h-[600px]">
        {/* Crossfade: every image stays mounted (so it is already loaded), the active one fades in on
            top while the previous one stays fully visible underneath - no blank frame between slides */}
        {images.map((src, index) => {
          const isActive = index === activeImage;
          const isPrevious = index === prevImageRef.current;
          return (
            <div
              key={`${src}-${index}`}
              aria-hidden={!isActive}
              className={`absolute inset-0 overflow-hidden ${isActive
                ? "z-[2] opacity-100 details-slide-in"
                : isPrevious
                  ? "z-[1] opacity-100"
                  : "z-0 opacity-0"
                }`}
            >
              {/* details-slide-in (globals.css): dissolve + slight zoom-settle, replayed on every change */}
              <Image
                src={src}
                alt={`${tab.title} work reference`}
                width={1207}
                height={600}
                className="w-full aspect-[1207/600] object-cover max-h-[600px]"
              />
            </div>
          );
        })}
        {/* arrows only when there is something to switch to */}
        {images.length > 1 && (
        <>
        <button
          type="button"
          onClick={showPreviousImage}
          aria-label="Previous image"
          className="absolute z-[3] left-5 top-1/2 -translate-y-1/2 w-8 h-8 xl:w-10 xl:h-10 2xl:h-[50px] 2xl:w-[50px] rounded-full border border-white/70 bg-black/20 text-white flex items-center justify-center hover:bg-secondary transition-colors group cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 xl:w-auto xl:h-auto text-secondary group-hover:text-white group-hover:-translate-x-[1px] transition transition-all linear" strokeWidth={1.7} />
        </button>
        <button
          type="button"
          onClick={showNextImage}
          aria-label="Next image"
          className="absolute z-[3] right-5 top-1/2 -translate-y-1/2 w-8 h-8 xl:w-10 xl:h-10 2xl:h-[50px] 2xl:w-[50px] rounded-full border border-white/70 bg-black/20 text-white flex items-center justify-center hover:bg-secondary transition-colors group cursor-pointer"
        >
          <ArrowRight className="w-4 h-4 xl:w-auto xl:h-auto text-secondary group-hover:text-white group-hover:translate-x-[1px] transition transition-all linear" strokeWidth={1.7} />
        </button>
        </>
        )}
      </div>
    ) : null;
  };

  if (!tabs.length) return null;

  return (
    <section className="relative overflow-hidden " ref={sectionRef}>
      <div className="py-80px relative bg-f5f5">
        <div className="container relative">
          <div className={`2xl:max-w-[1008px] 3xl:max-w-[1208px] ${isArabic ? "mr-auto" : "ml-auto"}`} >
            <div className="relative z-20">
              <div className="hidden lg:block [&_li]:text-paragraph [&_li]:text-18 [&_li]:opacity-85 [&_li]:mb-4">
                {/* each tab is as wide as its label (+ padding), at least 242px; the bar fits its tabs in one line and
                    becomes a draggable slider when they don't fit (Swiper locks itself when everything fits) */}
                {/* exactly 4 tabs: the bar spans the full width and the tabs grow to fill it */}
                <div className={`${fillTabs ? "w-full" : "w-fit"} max-w-full border border-black/10 mb-2 xl:mb-[27px]`}>
                  <Swiper
                    slidesPerView="auto"
                    grabCursor
                    dir={isArabic ? "rtl" : "ltr"}
                    onSwiper={(swiper) => { tabsSwiperRef.current = swiper; }}
                    onAfterInit={(swiper) => setTabsScrollable(!swiper.isLocked)}
                    onLock={() => setTabsScrollable(false)}
                    onUnlock={() => setTabsScrollable(true)}
                    className="!overflow-hidden"
                  >
                  {tabs.map((tab) => {
                    const isActive = activeTab === tab.serviceName;

                    return (
                      <SwiperSlide
                        key={tab.serviceName}
                        className={`!w-auto ${fillTabs ? "grow" : ""} border-black/10 ${isArabic ? "border-l last:border-l-0" : "border-r last:border-r-0"}`}
                      >
                      <button
                        type="button"
                        onClick={() => handleTabChange(tab)}
                        className={`relative overflow-hidden ${fillTabs ? "w-full" : ""} min-h-[42px] min-w-[210px] px-6 xl:px-8 3xl:px-10 py-3 xl:py-6 whitespace-nowrap text-19 leading-[1.473684210526316] transition-colors duration-300 ${tabsScrollable ? "cursor-[inherit]" : "cursor-pointer"}`}
                      >
                        {/* 👉 Base background (for hover) */}
                        <span className={`absolute inset-0 transition-colors duration-300 ${!isActive ? "bg-transparent hover:bg-white" : "" }`} />

                        {/* 👉 Gradient layer (one-direction animation) */}
                        <span className={`absolute inset-0 bg-gradient-to-r from-[#4bb5f4] to-[#2d41b8] origin-left
                          ${isActive
                            ? "scale-x-100 transition-transform duration-300 ease-out"
                            : "scale-x-0 transition-none"
                          }`}
                        />

                        {/* 👉 Text */}
                        <span className={`relative z-10 ${isActive ? "text-white" : "text-paragraph"} transition-colors duration-400`}>
                          {tab.serviceName}
                        </span>
                      </button>
                      </SwiperSlide>
                    );
                  })}
                  </Swiper>
                </div>
                {renderTabContent(activeTabData)}
                {renderTabImage(activeTabData)}
              </div>

              <div className="lg:hidden border-t border-black/15">
                {tabs.map((tab, index) => {
                  const isOpen = openMobileTab === index;

                  return (
                    <div key={tab.title} ref={(element) => { mobileTabRefs.current[index] = element; }} className="border-b border-black/15" >
                      <button type="button" onClick={() => handleMobileTabChange(tab, index)}
                        className={`w-full min-h-[58px] flex items-center justify-between gap-4 text-start py-3 ${isOpen ? "text-white" : "text-black" }`} >
                        <span className={`text-18 font-light leading-[1.35] ${isOpen ? "bg-gradient-to-r from-[#4bb5f4] to-[#2d41b8] px-4 py-2 text-white" : "" }`} >
                          {tab.title}
                        </span>
                        <span
                          className={`flex w-[35px] h-[35px] rounded-full border border-black/20 justify-center items-center transition-transform duration-500 ${isOpen ? "rotate-180" : ""}`} >
                          <Image src="/assets/images/about-us/toparrow.svg" width={14} height={14} alt="arrow" />
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen ? (
                          <motion.div
                            key={`${tab.title}-content`}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{
                              height: {
                                duration: MOBILE_ACCORDION_DURATION / 1000,
                                ease: [0.4, 0, 0.2, 1],
                              },
                              opacity: { duration: 0.25 },
                            }}
                            className="overflow-hidden"
                          >
                            <div ref={(element) => {  mobilePanelRefs.current[index] = element; }}
                              className="bg-white text-primary px-4 py-6 sm:px-6 sm:py-8 mb-4 min-w-0 break-words [&_ul]:w-full [&_li]:whitespace-normal [&_li]:mb-2 [&_li]:xl:mb-3 
                              [&_li]:text-paragraph [&_li]:text-[100] [&_li]:break-words"
                            >
                              {renderTabContent(tab)}
                              {renderTabImage(tab)}
                            </div>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className={`absolute hidden xl:block top-0 lg:bottom-[73px] z-10 ${isArabic
          ? "left-0 lg:right-[-450px] 3xl:right-[-290px]"
          : "right-0 lg:left-[-450px] 3xl:left-[-290px]"
          }`}
        >
          <MotionImage
            width={1500}
            height={1000}
            style={{ y: shapeY }}
            src="/assets/images/svg/sv-02.svg"
            className={`w-[500px] h-[992px] md:w-[150px] md:h-[340px] lg:w-[742px] lg:h-[1040px] object-cover object-center ${isArabic ? "-scale-x-100" : ""
              }`}
            alt=""
          />
        </div>
      </div>
    </section>
  );
};

export default DetailsTab;
