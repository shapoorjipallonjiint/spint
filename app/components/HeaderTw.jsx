"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import NavPage from "../components/common/NavPage";
import NavPageSearch from "../components/common/NavPageSearch";
import { AnimatePresence, motion } from "framer-motion";
import HomeMobileNavbar from "../components/common/HomeMobileNavbar";
import HomeMobileNavbarSearch from "../components/common/HomeMobileNavbarSearch";
import Image from "next/image";
import useIsPreferredLanguageArabic from "@/lib/getPreferredLanguage";
import { useHeaderPortal } from "@/contexts/headerContent";

gsap.registerPlugin(ScrollToPlugin);
gsap.registerPlugin(ScrollTrigger);

const sections = [
  { id: "section1", label: "" },
  { id: "section2", label: "SP GROUP" },
  { id: "section3", label: "SPINT" },
  { id: "section4", label: "SERVICES" },
  { id: "section5", label: "PROJECTS" },
  { id: "section6", label: "PEOPLE" },
  { id: "section7", label: "PEOPLE" },
];

const HeaderTw = ({ activeSection, setActiveSection, setIndexToScroll, socials, skipIntro = false }) => {
  const isArabic = useIsPreferredLanguageArabic();
  const headerRef = useRef(null);
  const navItemsRef = useRef([]);
  navItemsRef.current = [];
  const [searchActive, setSearchActive] = useState(false);
  // Employee Login button (admin Header); null when hidden
  const portal = useHeaderPortal();

  const addToNavRefs = (el) => {
    if (el && !navItemsRef.current.includes(el)) {
      navItemsRef.current.push(el);
    }
  };

  useGSAP(() => {
    const tl = gsap.timeline();

    // .bxone initial animation
    tl.fromTo(
      ".bxone",
      {
        height: "0%",
      },
      {
        height: "100%",
        duration: 1,
        delay: 3.5,
        ease: "Power3.easeInOut",
      },
    );

    // .bxtwo jump-style animation
    gsap.set(".bxtwo", {
      height: "20%",
      y: "100%",
    });

    tl.to(".bxtwo", {
      y: "-10%",
      duration: 0.5,
      ease: "back.out(1.7)",
    })
      .to(".bxtwo", {
        y: "0%",
        duration: 0.3,
        ease: "power2.out",
      })
      .to(".bxtwo", {
        height: "100%",
        duration: 1,
        ease: "power2.inOut",
      });

    // Continue your timeline
    tl.fromTo(
      ".logsc",
      {
        autoAlpha: 0,
        y: 10,
      },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.4,
        ease: "back.out(1)",
      },
    );

    tl.fromTo(
      ".logsc-btn",
      {
        autoAlpha: 0,
        yPercent: 20,
      },
      {
        autoAlpha: 1,
        yPercent: 0,
        duration: 0.45,
        ease: "power3.out",
      },
      "+=0.2",
    );

    tl.fromTo(
      ".mnsc",
      {
        opacity: 0,
        scale: 1.1,
      },
      {
        scale: 1,
        opacity: 1,
        duration: 0.5,
        delay: "-=0.5", // relative overlap
        ease: "power3.easeInOut",
      },
    );

    tl.fromTo(
      ".scrlldwn",
      {
        opacity: 0,
        y: -10,
      },
      {
        y: 0,
        opacity: 1,
        duration: 0.5,
        ease: "power3.easeInOut",
      },
    );

    tl.fromTo(
      ".arcrcl",
      {
        rotate: "180deg",
      },
      {
        rotate: 0,
        duration: 1,
        ease: "Power3.easeInOut",
      },
    );

    // back on the home page via the browser's Back button: show the sidebar in its final state, no intro
    if (skipIntro) {
      tl.progress(1);
      gsap.set(".hdr-arrow-intro", { animation: "none", opacity: 1 }); // the arrow's CSS fade-in
    }
  }, []);

  const [logostatus, setLogostatus] = useState(false);
  // mobile-only logo + menu icon: also dark on slide 3, whose top half is the white credentials panel on phones
  const [mobileDarkHeader, setMobileDarkHeader] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileMenuOpenSearch, setMobileMenuOpenSearch] = useState(false);

  const length = activeSection.length;

  useEffect(() => {
    const lastValue = Number(activeSection[activeSection.length - 1]);

    if (lastValue == 6) {
      setLogostatus(true); // set only once
    } else {
      setLogostatus(false);
    }
    setMobileDarkHeader(lastValue == 6 || lastValue == 3);
  }, [activeSection]);

  const nextSection = sections.find(
    (section) =>
      section.id === `section${parseInt(activeSection[length - 1]) + 1}`,
  );
  const scrollStep = 700;
  const scrollLock = useRef(false);

  const handleScroll = (sectionId) => {
    if (scrollLock.current) return;

    scrollLock.current = true;
    setTimeout(() => {
      scrollLock.current = false;
    }, 1800);


    switch (sectionId) {
      case "section1":
        setIndexToScroll(0);
        break;
      case "section2":
        setIndexToScroll(1);
        break;
      case "section3":
        setIndexToScroll(2);
        break;
      case "section4":
        setIndexToScroll(3);
        break;
      case "section5":
        setIndexToScroll(4);
        break;
      case "section6":
        setIndexToScroll(5);
        break;
      case "section7":
        setIndexToScroll(6);
        break;
    }
  };

  const activeIndex = sections.findIndex((s) => s.id === activeSection);
  const [menuOpen, setMenuOpen] = useState(false);
  // side header turns white while either the menu or the search panel is open
  const panelOpen = menuOpen || searchActive;

  // SP International, services, sectors and map slides use a blue-tinted header panel
  const isTintedHeader = ["section3", "section4", "section5", "section6"].includes(activeSection);

  return (
    <>
      <div
        className={`fixed top-4 lg:top-13 ${isArabic ? "left-0 lg:left-10 3xl:left-38" : "right-0 lg:right-10 3xl:right-38"} z-50 w-full`}
      >
        <div
          className={`flex gap-8 items-center justify-between lg:justify-end px-4 lg:px-0`}
        >
          <div
            className="flex justify-center items-center lg:hidden"
            onClick={() => handleScroll("section1")}
          >
            <Image
              src="/assets/logos/final-sp-logo.png"
              width={90}
              height={55}
              className={`logsc w-auto max-h-[50px] ${mobileDarkHeader ? "block" : "hidden"}`}
              alt="main-logo"
            />

            <Image
              src="/assets/logos/final-sp-logo.png"
              width={90}
              height={55}
              className={`logsc w-auto max-h-[50px] invert brightness-0 ${mobileDarkHeader ? "hidden" : "block"}`}
              alt="logo"
            />
          </div>
          <div className="flex gap-6 lg:gap-2">
            {/* Arabic language button hidden for now
            <a href="#">
              <div
                className={`flex items-center justify-center z-[1]  cursor-pointer relative  h-[24px] lg:h-[31px]  ${logostatus === true ? "bg-[#00000040] lg:bg-[#ffffff]" : "bg-[#00000040]"} rounded-[15px]`}
              >
                {/ * gradient ring on the pill's edge (the fixed-ratio grbdr.svg shrank inside the pill) * /}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[inherit] p-px bg-gradient-to-r from-[#30B6F9] via-[#1E45A2] to-[#30B6F9] bg-[length:200%_200%] animate-[gradient_3s_linear_infinite]"
                  style={{
                    WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                    WebkitMaskComposite: "xor",
                    maskComposite: "exclude",
                  }}
                />
                <p
                  className={`mb-0 font-[300] text-[11px] lg:text-[16px] px-5 ${logostatus === true ? "text-[#ffffff] lg:text-[#000]" : "text-[#ffffff]"}`}
                >
                  {isArabic ? "العربية" : "العربية"}
                </p>
              </div>
            </a>
            */}
            <div
              className="flex lg:hidden justify-center items-center "
              onClick={() => setMobileMenuOpen(true)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="27"
                height="22"
                viewBox="0 0 33 26"
                fill="none"
              >
                <path
                  d="M32 1L1 0.999997"
                  stroke={mobileDarkHeader ? "#1E45A2" : "#ffffff"}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M32 13L1 13"
                  stroke="#30B6F9"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M32 25L1 25"
                  stroke={mobileDarkHeader ? "#1E45A2" : "#ffffff"}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            {/* desktop only (its button is hidden on mobile; an empty link here added a 24px flex gap after the menu icon) */}
            {portal && (
            <a
              href={portal.href}
              target="_blank"
              className="hidden lg:block"
            >
              <div
                className={`hidden lg:flex items-center justify-center z-[1]  cursor-pointer relative  h-[31px] ${logostatus === true ? "bg-[#00000040] lg:bg-[#ffffff]" : "bg-[#00000040]"} rounded-[15px]`}
              >
                <img
                  src="../assets/images/border-wide2.svg"
                  alt="Logo"
                  className="absolute w-full h-full"
                />
                <p
                  className={`mb-0 ${logostatus === true ? "text-[#ffffff] lg:text-[#000]" : "text-[#ffffff]"} z-1 font-[300] text-[16px] px-4 pt-[1px] uppercase`}
                >
                  {portal.label}
                </p>
              </div>
            </a>
            )}
          </div>
          <div
            className="hidden lg:flex cursor-pointer items-center justify-center bg-black rounded-full p-2 w-11 h-11 overflow-hidden"
            onClick={() => {
              setSearchActive(!searchActive);
              setMenuOpen(false);
            }}
          >
            {/* Search icon */}
            <div
              className={`
      absolute transition-all duration-300 ease-in-out
      ${
        searchActive
          ? "opacity-0 scale-95 rotate-90"
          : "opacity-100 scale-100 rotate-0"
      }
    `}
            >
              <Image
                src="../assets/images/search.svg"
                alt="Search"
                width={18}
                height={18}
              />
            </div>

            {/* Close icon – SAME SVG, SAME SIZE */}
            <div
              className={`
      absolute transition-all duration-300 ease-in-out
      ${
        searchActive
          ? "opacity-100 scale-100 rotate-0"
          : "opacity-0 scale-95 -rotate-90"
      }
    `}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="#30b6f9"
                width="24"
                height="24"
              >
                <path d="M18.3 5.7a1 1 0 0 0-1.4 0L12 10.6 7.1 5.7a1 1 0 1 0-1.4 1.4L10.6 12l-4.9 4.9a1 1 0 1 0 1.4 1.4L12 13.4l4.9 4.9a1 1 0 0 0 1.4-1.4L13.4 12l4.9-4.9a1 1 0 0 0 0-1.4Z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* <header className="fixed top-0 left-0 z-50 hidden lg:block"> */}
      <header
        className={`fixed top-0 ${isArabic ? "right-0" : "left-0"} z-20 hidden lg:block`}
      >
        <div className="flex">
          <div className="flex w-[150px] h-screen">
            {activeSection !== "section1" && (
              <nav className="flex flex-col justify-center gap-4 opacity-0">
                {sections.map((section, index) => {
                  const activeIndex = sections.findIndex(
                    (s) => s.id === activeSection,
                  );
                  const distance = Math.abs(index - activeIndex);
                  const opacity = Math.max(1 - distance * 0.3, 0.1);

                  const isActive = activeSection === section.id;
                  const isBlackTheme = ["section3", "section4"].includes(
                    activeSection,
                  );

                  const baseColor = isBlackTheme
                    ? "text-black hover:text-red"
                    : "text-white hover:text-white";

                  return (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleScroll(section.id);
                      }}
                      style={{ opacity }}
                      className={`transition-all duration-300 font-[300] hover:font-[700] text-12 z-1000
  ${isActive ? `font-[700] activebfr ${baseColor}` : `nonactivebfr ${baseColor}`}`}
                    >
                      {section.label}
                    </a>
                  );
                })}
              </nav>
            )}
          </div>
          <div
            className={`${isArabic ? "right-spacing" : "left-spacing"} fixed h-full py-[50px]`}
          >
            <div
              ref={headerRef}
              className={`${isArabic ? "mr-0" : "ml-0"}  w-[125px] 3xl:w-[133px] h-full relative
      transition-all duration-300
      ${panelOpen ? "bg-white" : "bg-transparent"}
  `}
            >
              <div className="bg-transparent  w-full absolute z-[-2] bxone"></div>
              <div
                className={`shadow h-[20%] w-full absolute z-[-1] bottom-0 bxtwo transition-[background-color,backdrop-filter] duration-700 ease-in-out ${
                  isTintedHeader ? "bg-[#1E45A221] backdrop-blur-[15px]" : "bg-white/10 backdrop-blur-[10px]"
                }`}
              >
                <span className="absolute top-0 left-0 w-px h-full bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.2)_50%,rgba(255,255,255,0)_100%)]"></span>
                <span className="absolute top-0 right-0 w-px h-full bg-[linear-gradient(180deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.2)_50%,rgba(255,255,255,0)_100%)]"></span>
              </div>
              <div className="flex flex-col justify-between h-full pt-10 pb-[21px] z-10 w-full">
                <div
                  className="flex justify-center items-center"
                  onClick={() => handleScroll("section1")}
                >
                  {/* both logos stacked and cross-faded; .logsc sits on the wrapper because the intro gsap
                      animation sets inline opacity on it, which would override the fade on the images.
                      The colour logo shows on blue-tinted slides and on the white header (menu / search open). */}
                  <div className="logsc relative w-[90px] h-[51px]">
                    <Image
                      className={`absolute inset-0 m-auto w-full h-full object-contain brightness-0 invert transition-opacity duration-700 ease-in-out ${
                        isTintedHeader || panelOpen ? "opacity-0" : "opacity-100"
                      }`}
                      src="/assets/logos/final-sp-logo.png"
                      alt="Logo"
                      width={1522}
                      height={897}
                    />
                    <Image
                      className={`absolute inset-0 m-auto w-full h-full object-contain transition-opacity duration-700 ease-in-out ${
                        isTintedHeader || panelOpen ? "opacity-100" : "opacity-0"
                      }`}
                      src="/assets/logos/final-sp-logo.png"
                      alt=""
                      aria-hidden="true"
                      width={1522}
                      height={897}
                    />
                  </div>
                </div>
                <div className="flex justify-center items-center">
                  {/* <img
                    src="/assets/images/menu-crbs.svg"
                    className="mnsc cursor-pointer"
                    alt="Menu"
                    width={31}
                    height={24}
                  /> */}
                  {/* {!menuOpen ? (
  // DESKTOP HAMBURGER
  <img
    src="/assets/images/menu-crbs.svg"
    className="mnsc cursor-pointer"
    alt="Menu"
    width={31}
    height={24}
    onClick={() => setMenuOpen(true)}
  />
) : (
  // DESKTOP CLOSE ICON
  <img
    src="/assets/images/icons/close.svg"
    className="cursor-pointer"
    alt="Menu"
    width={22}
    height={22}
    onClick={() => setMenuOpen(false)}
  />
)} */}

                  <button
                    onClick={() => {
                      // while search is open this button shows the X, so it closes search instead of opening the menu
                      if (searchActive) {
                        setSearchActive(false);
                        return;
                      }
                      setMenuOpen((prev) => !prev);
                    }}
                    className={` ${isArabic ? "-scale-x-100" : ""} relative w-[31px] h-[24px] flex items-center justify-center cursor-pointer 2xl:pt-[70px]`}
                    aria-label="Menu Toggle"
                  >
                    <svg
                      width="31"
                      height="24"
                      viewBox="0 0 31 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className={`menu-icon ${panelOpen ? "open" : ""} ${isTintedHeader ? "tinted" : ""} logsc-btn`}
                    >
                      <line
                        x1="0"
                        y1="2"
                        x2="31"
                        y2="2"
                        className="line line1"
                      />
                      <line
                        x1="0"
                        y1="12"
                        x2="31"
                        y2="12"
                        className="line line2"
                      />
                      <line
                        x1="0"
                        y1="22"
                        x2="31"
                        y2="22"
                        className="line line3"
                      />
                    </svg>
                  </button>
                </div>
                <div
                  className={`flex flex-col gap-3 justify-center items-center border-t ${
                    panelOpen ? "border-[#626262]" : "border-white/25"
                  } cursor-pointer scrlldwn`}
                  // onClick={() => handleScroll(nextSection.id)}
                  onClick={() => {
                    if (!nextSection) {
                      handleScroll("section6");
                      return;
                    }

                    handleScroll(nextSection.id);
                  }}
                >
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={activeSection === "section7" ? "up" : "down"}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.35 }}
                      className={`${
                        panelOpen ? "text-[#626262]" : isTintedHeader ? "text-black" : "text-white"
                      } transition-colors duration-700 ease-in-out font-[300] text-[13px] leading-[25px] pt-3 uppercase`}
                    >
                      {activeSection === "section7"
                        ? isArabic
                          ? "اسحب للأعلى"
                          : "scroll up"
                        : isArabic
                          ? "اسحب للأسفل"
                          : "scroll down"}
                    </motion.p>
                  </AnimatePresence>

                  {/* <img src="/assets/images/round-arrow-down-menu.svg" alt="Arrow" width={87} height={87} /> */}
                  <div
                    className={`flex items-center relative group ${
                      panelOpen ? "border rounded-full border-[#626262]" : ""
                    }`}
                  >
                    <Image
                      src="/assets/images/round-circle.svg"
                      alt="Arrow"
                      width={87}
                      height={87}
                      className={`transition-opacity duration-700 ease-in-out ${isArabic ? "-scale-x-100" : ""} ${
                        isTintedHeader && !panelOpen ? "opacity-0" : "opacity-100"
                      }`}
                    />
                    {/* primary-stroke copy of the animated circle, faded in on blue-tinted slides */}
                    <Image
                      src="/assets/images/round-circle-primary.svg"
                      alt=""
                      aria-hidden="true"
                      width={87}
                      height={87}
                      className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${isArabic ? "-scale-x-100" : ""} ${
                        isTintedHeader && !panelOpen ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <Image
                      src="/assets/images/arrow-down.svg"
                      alt="Arrow"
                      width={35}
                      height={35}
                      className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0
               group-hover:scale-110 transition-transform duration-300 ease-in-out
               hdr-arrow-intro animate-[scaleFade_0.8s_ease-out_forwards] [animation-delay:1.5s] ${
                 activeSection === "section7" ? "rotate-180 duration-500" : ""
               } `}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
      <div
        className="block lg:hidden absolute bottom-0 z-20 right-1/2 translate-x-1/2"
        // onClick={() => handleScroll(nextSection.id)}
        onClick={() => {
          if (!nextSection) {
            handleScroll("section6");
            return;
          }

          handleScroll(nextSection.id);
        }}
      >
        <div className="w-[35px] h-[35px] md:w-[45px] md:h-[45px] lg:w-[35px] lg:h-[35px] bg-primary flex items-center justify-center  mx-auto xs-mb-12 mb-7">
          <div
            className={`${
              menuOpen ? "border-[#626262]" : "border-white"
            } w-[22px] h-[22px]  md:w-[30px] md:h-[30px] lg:w-[22px] lg:h-[22px] border rounded-full flex items-center justify-center `}
          >
            <img
              src="../assets/images/home/downarrow.svg"
              className={`${activeSection === "section7" ? "rotate-180 duration-500" : " duration-500"}`}
            />
          </div>
        </div>
      </div>
      <NavPageSearch
        isOpen={searchActive}
        closeMenu={() => setMenuOpen(false)}
        searchActive={searchActive}
        closeSearch={() => setSearchActive(false)}
        socials={socials}
      />
      <NavPage isOpen={menuOpen} closeMenu={() => setMenuOpen(false)} socials={socials} />
      <HomeMobileNavbar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        setMobileMenuOpenSearch={setMobileMenuOpenSearch}
      />
      <HomeMobileNavbarSearch
        isOpen={mobileMenuOpenSearch}
        onClose={() => setMobileMenuOpenSearch(false)}
        navbarClose={() => setMobileMenuOpen(false)}
      />
    </>
  );
};

export default HeaderTw;
