"use client"

import H2Title from "../../../../components/common/H2Title";
import { motion, AnimatePresence } from "framer-motion"
import { moveUp } from "../../../motionVarients";
import Image from "next/image";
import { useApplyLang } from '@/lib/applyLang'
import { useEffect, useState } from "react";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";

const Certifications = ({ data }) => {
  const t = useApplyLang(data);

  // full view (same look as the Accreditation page's viewer): the certificates that have an image, in grid order
  const viewable = (t.itemsOne || []).map((item, index) => ({ ...item, index })).filter((item) => item.icon);
  const count = viewable.length;
  // position in `viewable` of the certificate shown full size; null = closed
  const [active, setActive] = useState(null);
  const current = active !== null ? viewable[active] : null;
  const isOpen = current !== null && current !== undefined;

  const close = () => setActive(null);
  const next = () => setActive((a) => (a === null ? a : (a + 1) % count));
  const prev = () => setActive((a) => (a === null ? a : (a - 1 + count) % count));

  // keep the page behind the popup from scrolling
  useLockBodyScroll(isOpen);

  // Esc closes, arrow keys move between certificates
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") setActive((a) => (a === null ? a : (a + 1) % count));
      if (e.key === "ArrowLeft") setActive((a) => (a === null ? a : (a - 1 + count) % count));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, count]);

  return (
    <section className="pt-80px">
      <div className="container ">
       <div className="border-b border-cmnbdr pb25">
         <H2Title titleText={t.title} marginClass="mb-5 lg:mb-10 2xl:mb-15" />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 gap-y-10">
          {
            t.itemsOne.map((item, index) => (
              <div key={index}>
                <motion.div variants={moveUp(0.4 + 0.1 * index)} initial="hidden" whileInView="show" viewport={{ amount: 0.2, once: true }}>
                  <div className="border-b border-cmnbdr pb-30px mb-4">
                    {item.icon && (
                      <button
                        type="button"
                        onClick={() => setActive(viewable.findIndex((v) => v.index === index))}
                        aria-label={item.title || undefined}
                        className="block cursor-pointer"
                      >
                        <Image src={item.icon} alt={item.iconAlt?.trim() || ""} width={360} height={360} className="w-auto h-28 md:h-36 2xl:h-[180px] max-w-full object-contain" />
                      </button>
                    )}
                  </div>
                  <h3 className="text-20 md:text-26 leading-[1.2] 2xl:leading-[1.4] font-light font-title max-w-[85%]">{item.title}</h3>
                </motion.div>
              </div>
            ))
          }
        </div>
       </div>
      </div>

      {/* ================= FULL VIEW MODAL ================= */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            role="dialog"
            aria-modal="true"
            aria-label={current.title || undefined}
          >
            <motion.div
              className="bg-zinc-900 w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden relative"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex justify-between items-center gap-4 p-4 border-b border-white/10 text-white">
                <div className="min-w-0">
                  <h3 className="font-medium">{current.title}</h3>
                  {count > 1 && (
                    <p className="text-xs text-white/50">
                      {active + 1} / {count}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="w-10 h-10 shrink-0 rounded-full hover:bg-white/10 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Certificate at full size */}
              <div className="flex-1 bg-white relative">
                <motion.div
                  key={current.index}
                  className="absolute inset-4 md:inset-8"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25 }}
                >
                  <Image
                    src={current.icon}
                    alt={current.iconAlt?.trim() || current.title || ""}
                    fill
                    sizes="(max-width: 1152px) 100vw, 1152px"
                    className="object-contain"
                  />
                </motion.div>

                {/* Navigation: inside the certificate area (not the whole panel) so the arrows sit at the
                    certificate's vertical centre instead of being pulled up by the header */}
                {count > 1 && (
                  <div className="absolute inset-0 flex items-center justify-between px-4 pointer-events-none">
                    <button
                      type="button"
                      onClick={prev}
                      aria-label="Previous"
                      className="pointer-events-auto w-12 h-12 flex items-center justify-center bg-black/60 text-white rounded-full cursor-pointer"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={next}
                      aria-label="Next"
                      className="pointer-events-auto w-12 h-12 flex items-center justify-center bg-black/60 text-white rounded-full cursor-pointer"
                    >
                      →
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default Certifications;
