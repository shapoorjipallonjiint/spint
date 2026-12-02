"use client";
import {
  motion,
  useScroll,
  useTransform,
  useInView,
  AnimatePresence,
} from "framer-motion";
import { moveUp, moveLeft, moveRight } from "@/app/components/motionVarients";
import { useRef, useState, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay, Controller } from "swiper/modules";
import { assets } from "@/app/assets/index";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import H2Title from "@/app/components/common/H2Title";
import Image from "next/image";
import { useApplyLang } from "@/lib/applyLang";
import useIsPreferredLanguageArabic from "@/lib/getPreferredLanguage";

import { withNormalSpaces } from "@/lib/withNormalSpaces";
import { scrollBelowHeader } from "@/lib/scrollBelowHeader";
gsap.registerPlugin(ScrollTrigger);

// Created once, outside the component (creating it inside re-creates the component every render)
const MotionImage = motion.create(Image);

// Owns its ref + useScroll, so the target is always mounted when the hook runs.
// The frame has the fixed height; the image is PARALLAX px taller at both ends, so moving it by up to
// +/-PARALLAX never shows the background above or below it.
const PARALLAX = 60;
const ParallaxImage = ({ src, alt }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-PARALLAX, PARALLAX]);

  return (
    <div
      className="relative overflow-hidden shadow-2xl h-[350px] lg:h-[460px] xl:h-[555px] 3xl:h-[580px]"
      ref={ref}
    >
      <MotionImage
        width={900}
        height={700}
        style={{ y, top: -PARALLAX, height: `calc(100% + ${PARALLAX * 2}px)` }}
        src={src}
        alt={alt}
        className="absolute inset-x-0 w-full object-cover"
      />
    </div>
  );
};

// Tailwind `lg` = 1024px. Below it the accordion shows, from it the slider. Both are rendered and CSS
// (lg:hidden / hidden lg:block) picks one, so the section has its final height from the first paint.
const DESKTOP_QUERY = "(min-width: 1024px)";

const ExpertiseSec = ({ data }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [imageSwiper, setImageSwiper] = useState(null);
  const [contentSwiper, setContentSwiper] = useState(null);
  const [openIndex, setOpenIndex] = useState(0); // accordion: first item open by default
  const sectionRef = useRef(null);
  const headerRefs = useRef([]);
  const isArabic = useIsPreferredLanguageArabic();
  const t = useApplyLang(data);

  // autoplay starts only once the section has scrolled into view (Swiper starts it on init, so hold it until then),
  // and only while the slider is the visible layout (desktop)
  const isInView = useInView(sectionRef, { once: true, amount: 0.45 });
  useEffect(() => {
    if (!imageSwiper?.autoplay) return;
    const mql = window.matchMedia(DESKTOP_QUERY);
    const sync = () => {
      if (imageSwiper.destroyed) return;
      if (isInView && mql.matches) imageSwiper.autoplay.start();
      else imageSwiper.autoplay.stop();
    };
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, [imageSwiper, isInView]);

  // reveal overlay: the tween and its ScrollTrigger live in a gsap context, reverted when the section unmounts
  // (client-side navigation) or the language flips, so no stale triggers are left behind
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".reveal-overlay4",
        { xPercent: 0 },
        {
          xPercent: isArabic ? -100 : 100,
          duration: 2.7,
          ease: "expo.out",
          scrollTrigger: {
            trigger: section,
            start: "top 50%",
            toggleActions: "play none none none",
          },
        },
      );
    }, section);
    return () => ctx.revert();
  }, [isArabic]);

  // Parallax for shape
  const { scrollYProgress: shapeProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const shapeY = useTransform(shapeProgress, [0, 1], [-200, 200]);

  const toggleAccordion = (index) => {
    const willOpen = openIndex !== index;
    setOpenIndex(willOpen ? index : null);

    // The previously open panel collapses above the clicked header and shifts the page,
    // so once the open / close animation (0.35s) is done, glide the clicked header to the top, below the header bar.
    if (willOpen) {
      setTimeout(() => scrollBelowHeader(headerRefs.current[index]), 370);
    }
  };

  return (
    <section
      className="relative section-spacing bg-primary text-white overflow-hidden"
      ref={sectionRef}
    >
      <div className="reveal-overlay4 absolute inset-0 bg-black/20 z-20"></div>
      <div
        className={`hidden md:block absolute bottom-0 ${
          isArabic ? "left-0 -scale-x-100" : "right-0"
        } w-[280px]  lg:w-[519px]  md:w-[350px] md:h-[500px]  2xl:w-[519px] h-[525px] lg:h-[725px]`}
      >
        <MotionImage
          width={1500}
          height={1000}
          style={{ y: shapeY }}
          src={assets.mainShape}
          alt=""
        />
      </div>
      {/* relative z-10: keeps the text above the decorative shape lines (absolute, drawn earlier) */}
      <div className="container relative z-10">
        {/* Header */}
        <div className="mb-6 lg:mb-50px">
          <H2Title
            titleText={t.title}
            titleColor="white"
            marginClass="mb-4 xl:mb-5"
          />
          <motion.p
            variants={moveUp(0.4)}
            initial="hidden"
            whileInView="show"
            viewport={{ amount: 0.2, once: true }}
            className="text-19 leading-[1.473684210526316] font-light max-w-[85ch] pb-2 sm:pb-0 text-justify"
          >
            {t.subTitle}
          </motion.p>
        </div>

        {/* ============ TABLET & BELOW: ACCORDION ============ */}
        <div
            className="lg:hidden relative z-10 border-t border-white/30"
            dir={isArabic ? "rtl" : "ltr"}
          >
            {t.items.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <div key={index} className="border-b border-white/30">
                  <button
                    type="button"
                    ref={(el) => (headerRefs.current[index] = el)}
                    onClick={() => toggleAccordion(index)}
                    aria-expanded={isOpen}
                    aria-controls={`expertise-panel-${index}`}
                    id={`expertise-header-${index}`}
                    className="w-full flex items-center gap-4 py-5 scroll-mt-4 text-start"
                  >
                    {/* <span className="text-19 font-bold shrink-0">
                                            {String(index + 1).padStart(2, "0")}
                                        </span> */}
                    <span className="flex-1 text-[20px] md:text-[25px] leading-[1.3] font-light">
                      {item.title}
                    </span>
                    {/* Plus / minus icon */}
                    <span className="relative w-8 h-8 shrink-0 rounded-full border border-white/30 flex items-center justify-center">
                      <span className="absolute w-[12px] h-[2px] bg-white" />
                      <span
                        className={`absolute w-[2px] h-[12px] bg-white transition-transform duration-300 ${
                          isOpen ? "scale-y-0" : "scale-y-100"
                        }`}
                      />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`expertise-panel-${index}`}
                        role="region"
                        aria-labelledby={`expertise-header-${index}`}
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <div className="pb-8">
                          <div className="relative overflow-hidden shadow-2xl mb-6">
                            <Image
                              width={900}
                              height={700}
                              src={data.items[index].image}
                              alt={data.items[index].imageAlt}
                              className="w-full h-[240px] sm:h-[320px] md:h-[400px] object-cover"
                            />
                          </div>

                          <p className="text-white text-19 leading-[1.473684210526316] font-light text-justify mb-6">
                            {item.subTitle}
                          </p>

                          {/* <p className="text-white text-[22px] md:text-[25px] leading-[1.473684210526316] font-light mb-4">
                            Key Services
                          </p> */}
                          <div
                            dangerouslySetInnerHTML={{
                              __html: withNormalSpaces(item.description),
                            }}
                            className="our-expertise-item-desc text-white text-justify"
                            dir={isArabic ? "rtl" : "ltr"}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

        {/* ============ DESKTOP (lg+): SWIPER LAYOUT ============ */}
        <div className="hidden lg:block relative">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,48fr)_minmax(0,52fr)] gap-8 lg:gap-10 xl:gap-12 3xl:gap-[50px]">
              {/* Image Section - Swiper */}
              <motion.div
                variants={moveRight(0.4)}
                initial="hidden"
                whileInView="show"
                viewport={{ amount: 0.2, once: true }}
              >
                <Swiper
                  modules={[Navigation, Pagination, Autoplay, Controller]}
                  spaceBetween={50}
                  slidesPerView={1}
                  speed={700}
                  autoplay={{
                    delay: 7000,
                    disableOnInteraction: false,
                  }}
                  loop={true}
                  controller={{ control: contentSwiper }}
                  onSwiper={setImageSwiper}
                  onSlideChange={(swiper) => {
                    setCurrentSlide(swiper.realIndex);
                  }}
                  className="expertise-swiper"
                >
                  {data.items.map((item, index) => (
                    <SwiperSlide key={index}>
                      <ParallaxImage src={item.image} alt={item.imageAlt} />
                    </SwiperSlide>
                  ))}
                </Swiper>
              </motion.div>

              {/* Content Section - Static with Navigation */}
              <motion.div
                variants={moveLeft(0.6)}
                initial="hidden"
                whileInView="show"
                className={`${isArabic ? "3xl:mr-[40px]" : "3xl:ml-[40px]"}`}
                viewport={{ amount: 0.2, once: true }}
              >
                {/* Navigation - Fixed */}
                <div className="flex items-center gap-4 xl:gap-[50px] mb-5 xl:mb-[50px] border-b border-white/30 pb-4 xl:pb-[30px]">
                  <div className="flex items-center gap-[12px]">
                    <button
                      onClick={() => imageSwiper?.slidePrev()}
                      className="w-10 h-10 xl:w-50px xl:h-50px  rounded-full border border-white/20 flex items-center justify-center transition-colors"
                      aria-label="Previous slide"
                    >
                      <Image
                        width={20}
                        height={20}
                        src={assets.arrowLeft2}
                        alt=""
                        className="w-[14px] h-[14px]"
                      />
                    </button>
                    <button
                      onClick={() => imageSwiper?.slideNext()}
                      className="w-10 h-10 xl:w-50px xl:h-50px rounded-full border border-white/20 flex items-center justify-center transition-colors"
                      aria-label="Next slide"
                    >
                      <Image
                        width={20}
                        height={20}
                        src={assets.arrowRight2}
                        alt=""
                        className="w-[14px] h-[14px]"
                      />
                    </button>
                  </div>
                  <span className="text-19 leading-[1.473684210526316]">
                    <span className="font-bold ">
                      {" "}
                      {String(currentSlide + 1).padStart(2, "0")}
                    </span>
                    /{String(t.items.length).padStart(2, "0")}
                  </span>
                </div>

                {/* Dynamic Content - Swiper */}
                <Swiper
                  modules={[Autoplay, Controller]}
                  spaceBetween={50}
                  slidesPerView={1}
                  speed={700}
                  autoplay={false}
                  loop={true}
                  onSwiper={setContentSwiper}
                  allowTouchMove={false}
                  className="content-swiper"
                >
                  {t.items.map((item, index) => (
                    <SwiperSlide key={index}>
                      <div>
                        <h3 className="text-[22px] md:text-[25px] lg:text-29 leading-[1.344827586206897] font-light mb-4  xl:mb-5">
                          {item.title}
                        </h3>
                        {item.subTitle && (
                          <p className="text-white text-19 leading-[1.473684210526316] font-light text-justify mb-6">
                            {item.subTitle}
                          </p>
                        )}

                        {/* Services */}
                        {/* <p className="text-white text-24 font-light mb-4">
                          Key Services
                        </p> */}
                        <div
                          dangerouslySetInnerHTML={{
                            __html: withNormalSpaces(item.description),
                          }}
                          className="our-expertise-item-desc text-white text-justify"
                          dir={isArabic ? "rtl" : "ltr"}
                        />
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </motion.div>
            </div>
          </div>
      </div>
    </section>
  );
};

export default ExpertiseSec;
