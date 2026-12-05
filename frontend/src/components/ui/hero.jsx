import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Link } from "react-router-dom";
import { DotPattern } from "@/components/ui/dot-pattern";


const Hero = React.forwardRef(
  (
    {
      className,
      gradient = true,
      blur = true,
      title,
      subtitle,
      actions,
      titleClassName,
      subtitleClassName,
      actionsClassName,
      ...props
    },
    ref,
  ) => {
    const lampColor = "#3892ad";
    const baseColor = "#245F73";

    return (
      <section
        ref={ref}
        className={cn(
          "relative z-0 flex min-h-[75vh] sm:min-h-[85vh] w-full flex-col items-center justify-center overflow-hidden py-20 px-4 sm:px-6 lg:px-8 border-t transition-colors duration-300",
          "bg-[#080d12] text-white border-[#1d3a47]/80",
          className,
        )}
        style={{ width: "100%", maxWidth: "100%" }}
        {...props}
      >
        {/* Ambient Top Glow to intensify background richness */}
        <div
          className="absolute inset-0 pointer-events-none z-0 opacity-60"
          style={{
            background: "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(56, 146, 173, 0.28), rgba(8, 13, 18, 0) 70%)"
          }}
        />

        {/* Background Dot Pattern with Radial Mask */}
        <DotPattern
          width={24}
          height={24}
          cx={1}
          cy={1}
          cr={1}
          className={cn(
            "pointer-events-none [mask-image:radial-gradient(ellipse_600px_400px_at_center,white,transparent_85%)]",
            "fill-sky-500/25"
          )}
        />
        {gradient && (
          <div className="absolute top-0 isolate z-0 flex w-full max-w-full flex-1 items-start justify-center overflow-hidden pointer-events-none transform-gpu">
            {/* Main intense ambient glow */}
            <div
              className="absolute inset-auto z-50 h-48 w-[34rem] max-w-[85vw] -translate-y-[-20%] rounded-full opacity-90 transform-gpu pointer-events-none"
              style={{
                background: `radial-gradient(ellipse at center, ${lampColor}95 0%, ${lampColor}30 45%, transparent 70%)`
              }}
            />

            {/* Core Lamp bulb effect */}
            <motion.div
              initial={{ width: "10rem" }}
              viewport={{ once: true }}
              transition={{ ease: "easeInOut", delay: 0.2, duration: 0.6 }}
              whileInView={{ width: "24rem" }}
              className="absolute top-0 z-30 h-44 -translate-y-[15%] rounded-full transform-gpu pointer-events-none"
              style={{
                background: `radial-gradient(ellipse at center, ${baseColor}e6 0%, ${baseColor}40 50%, transparent 75%)`
              }}
            />

            {/* Glowing neon top beam line */}
            <motion.div
              initial={{ width: "16rem" }}
              viewport={{ once: true }}
              transition={{ ease: "easeInOut", delay: 0.2, duration: 0.6 }}
              whileInView={{ width: "42rem" }}
              className="absolute inset-auto z-50 h-1 max-w-[90vw] -translate-y-[-5%] transform-gpu"
              style={{
                background: `linear-gradient(to right, transparent, #64c4e3, ${lampColor}, transparent)`,
                boxShadow: "0 0 20px 2px rgba(100, 196, 227, 0.6)"
              }}
            />

            {/* Left gradient cone */}
            <motion.div
              initial={{ opacity: 0.6, width: "18rem" }}
              viewport={{ once: true }}
              whileInView={{ opacity: 1, width: "40rem" }}
              transition={{
                delay: 0.2,
                duration: 0.6,
                ease: "easeInOut",
              }}
              style={{
                backgroundImage: `conic-gradient(var(--conic-position), ${lampColor} 0%, transparent 65%)`,
              }}
              className="absolute inset-auto right-1/2 h-72 overflow-visible w-[40rem] max-w-[50vw] bg-gradient-conic via-transparent to-transparent [--conic-position:from_70deg_at_center_top] [mask-image:linear-gradient(to_bottom,white_10%,transparent_85%)] transform-gpu"
            />

            {/* Right gradient cone */}
            <motion.div
              initial={{ opacity: 0.6, width: "18rem" }}
              viewport={{ once: true }}
              whileInView={{ opacity: 1, width: "40rem" }}
              transition={{
                delay: 0.2,
                duration: 0.6,
                ease: "easeInOut",
              }}
              style={{
                backgroundImage: `conic-gradient(var(--conic-position), transparent 0%, transparent 35%, ${lampColor} 100%)`,
              }}
              className="absolute inset-auto left-1/2 h-72 w-[40rem] max-w-[50vw] bg-gradient-conic from-transparent via-transparent [--conic-position:from_290deg_at_center_top] [mask-image:linear-gradient(to_bottom,white_10%,transparent_85%)] transform-gpu"
            />
          </div>
        )}

        <motion.div
          initial={{ y: 80, opacity: 0.4 }}
          viewport={{ once: true }}
          transition={{ ease: "easeInOut", delay: 0.3, duration: 0.8 }}
          whileInView={{ y: 0, opacity: 1 }}
          className="relative z-50 w-full max-w-5xl mx-auto flex justify-center flex-1 flex-col items-center px-4 sm:px-6 gap-5 mt-10"
        >
          <div className="flex flex-col items-center text-center space-y-5 max-w-4xl mx-auto">
            <h2
              className={cn(
                "text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-tight bg-clip-text text-transparent",
                "bg-gradient-to-b from-white via-zinc-100 to-zinc-400",
                titleClassName,
              )}
            >
              {title}
            </h2>
            {subtitle && (
              <p
                className={cn(
                  "text-base sm:text-xl max-w-2xl leading-relaxed",
                  "text-zinc-400",
                  subtitleClassName,
                )}
              >
                {subtitle}
              </p>
            )}
            {actions && actions.length > 0 && (
              <div className={cn("flex flex-wrap justify-center gap-4 pt-4", actionsClassName)}>
                {actions.map((action, index) => {
                  const commonClass = cn(
                    "px-8 py-6 rounded-full font-bold text-base transition-all hover:scale-105 shadow-xl",
                    action.variant === "outline"
                      ? "border-zinc-700 text-white hover:bg-zinc-850 hover:text-white"
                      : "bg-[#245F73] text-[#F2F0EF] hover:bg-[#1b4b5c] shadow-[#245F73]/30"
                  );

                  if (action.onClick) {
                    return (
                      <Button
                        key={index}
                        variant={action.variant || "default"}
                        onClick={action.onClick}
                        className={commonClass}
                      >
                        {action.label}
                      </Button>
                    );
                  }

                  return (
                    <Link
                      key={index}
                      to={action.href || "#"}
                      className={cn(buttonVariants({ variant: action.variant || "default" }), commonClass)}
                    >
                      {action.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      </section>
    );
  },
);
Hero.displayName = "Hero";

export { Hero };
export default Hero;
