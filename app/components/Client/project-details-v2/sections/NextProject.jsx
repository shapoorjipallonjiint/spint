"use client";
import { useMediaQuery } from "react-responsive";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register ScrollTrigger plugin
if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
}

// Import your data
import { nextpjt } from "../data";
import { motion, useScroll, useTransform } from "framer-motion";
import SplitTextAnimation from "../../../common/SplitTextAnimation";
import H2Title from "../../../common/H2Title";
import Image from "next/image";
import useIsPreferredLanguageArabic from "@/lib/getPreferredLanguage";
import { useApplyLang } from "@/lib/applyLang";
import LangLink from "@/lib/LangLink";
import { projectFilterParams } from "@/lib/projectFilters";

// filters: the listing filters this project was reached with; the link keeps them, so the next page's Next Project
// stays within the same filtered results (none = the overall order)
const NextProject = ({ slug, title, thumbnail, filters }) => {
    const isArabic = useIsPreferredLanguageArabic();
    const filterParams = projectFilterParams(filters);
    const tTitle = useApplyLang(title);
    const isMobile = useMediaQuery({ maxWidth: 767 }); // < 768
    const isTablet = useMediaQuery({ minWidth: 768, maxWidth: 1023 }); // 768 - 1023
    // how far the image drifts up as the section scrolls away (matches the extra height below the frame)
    const imageDrift = isMobile ? 30 : isTablet ? 80 : 150;
    const imageContainerRef = useRef(null);
    const overlayRef = useRef(null);

    const imageContainerRefTwo = useRef(null);
    const { scrollYProgress: imageProgress } = useScroll({
        target: imageContainerRefTwo,
        offset: ["start end", "end start"],
    });
    // top of the image stays in view until the section is centred, then drifts up (object-top stays visible)
    const imageY = useTransform(imageProgress, [0, 0.5, 1], [0, 0, -imageDrift]);

    useEffect(() => {
        const container = imageContainerRef.current;
        const overlay = overlayRef.current;

        if (!container || !overlay) return;

        // Set initial state - overlay covers the image
        gsap.set(overlay, { scaleX: 1, transformOrigin: "right" });

        // Create ScrollTrigger animation - only once
        gsap.to(overlay, {
            scaleX: 0,
            ease: "power2.out",
            scrollTrigger: {
                trigger: container,
                start: "top 80%",
                end: "top 20%",
                toggleActions: "play none none none",
            },
        });

        return () => {
            ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
        };
    }, []);

    return (
        <section className="py-80px">
            <div className="container">
                <div className="grid grid-cols-1 lg:grid-cols-[auto_550px] xl:grid-cols-[auto_1fr] 3xl:grid-cols-[auto_963px] gap-4 lg:gap-20 xl:gap-[137px]">
                    <div className="mb-2 md:mb-3 lg:mb-10 xl:mb-[90px] flex flex-col justify-between items-left pt-0 2xl:pt-[45px] ">
                        <div className=" h-full">
                            <div className="text-20 2xl:text-29 font-light leading-[1.17] lg:pb-5 text-paragraph">
                                <SplitTextAnimation
                                    children={`${isArabic ? "المشروع التالي" : "Next Project"}`}
                                    staggerDelay={0.1}
                                    animationDuration={0.8}
                                    delay={0.2}
                                />
                            </div>
                            <div className=" flex lg:flex-col justify-between lg:justify-start xl:justify-between lg:items-start h-full gap-x-1 ">
                                {/* <p className="text-60 font-light leading-[1.17] text-black lg:max-w-[12ch] md:mb-3 lg:mb-[21px]">
                <SplitTextAnimation
                  children={nextpjt.subtitle}
                  staggerDelay={0.1} // Try smaller value
                  animationDuration={0.8}
                  delay={0.8}
                />
              </p> */}
                                <H2Title titleText={tTitle} marginClass={"md:mb-3 lg:mb-[21px]"} maxW={"lg:max-w-[12ch]"} />
                                <LangLink href={`/projects/${slug}${filterParams ? `?${filterParams}` : ""}`} className="w-fit">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className={`cursor-pointer w-[35px] h-[35px] xl:w-[71px] xl:h-[71px] ${isArabic ? "-scale-x-100" : ""}`}
                                        width="71"
                                        height="71"
                                        viewBox="0 0 71 71"
                                        fill="none"
                                    >
                                        <path
                                            d="M4.75781 4.76465H66.2437V66.2365"
                                            stroke="#30B6F9"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M66.2468 4.76465L5.05469 66.2365"
                                            stroke="#30B6F9"
                                            strokeWidth="2.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </LangLink>
                            </div>
                        </div>
                    </div>
                    <div ref={imageContainerRef} className="relative overflow-hidden">
                        {/* Fixed-height frame; the image layer starts at the frame's top and is taller by the
                            drift distance below, so the top of the image shows and it moves without gaps */}
                        <div className="relative overflow-hidden h-[420px] lg:h-[480px] xl:h-[603px]" ref={imageContainerRefTwo}>
                            <motion.div
                                style={{ y: imageY }}
                                className="absolute inset-x-0 top-0 -bottom-[30px] md:-bottom-[80px] lg:-bottom-[150px]"
                            >
                                <Image fill sizes="(min-width: 1024px) 50vw, 100vw" src={thumbnail} alt="" className="object-cover object-top" />
                            </motion.div>
                        </div>
                        {/* Overlay that reveals from right to left */}
                        <div ref={overlayRef} className="absolute inset-0 bg-white" />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default NextProject;
