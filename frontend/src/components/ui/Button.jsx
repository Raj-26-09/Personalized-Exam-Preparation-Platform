import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-medium ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        primary:
          "bg-gradient-to-r from-[#245F73] via-[#2c748c] to-[#1d5062] text-[#F2F0EF] hover:brightness-110 border border-[#3892ad]/40 shadow-lg shadow-[#245F73]/25 font-semibold active:scale-[0.98]",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        danger:
          "bg-rose-600 text-white hover:bg-rose-700 shadow-md font-semibold active:scale-[0.98]",
        outline:
          "border border-[#1d3a47] bg-[#080d12]/60 text-[#F2F0EF] hover:border-[#3892ad] hover:text-[#64c4e3]",
        secondary:
          "bg-[#1d3a47] text-[#F2F0EF] hover:bg-[#245F73] border border-[#3892ad]/30 active:scale-[0.98]",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-lg px-3 text-xs",
        lg: "h-11 rounded-xl px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, icon: Icon, iconPosition = 'left', children, ...props }, ref) => {
    const combinedClassName = cn(buttonVariants({ variant, size, className }), "gap-2");

    if (asChild) {
      const childList = React.Children.toArray(children).filter(
        child => typeof child !== 'string' || child.trim().length > 0
      );
      const targetChild = childList.find(React.isValidElement);

      if (targetChild) {
        return React.cloneElement(targetChild, {
          ...props,
          ref,
          className: cn(combinedClassName, targetChild.props.className),
          children: (
            <>
              {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" />}
              {targetChild.props.children}
              {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 shrink-0" />}
            </>
          ),
        });
      }
    }

    return (
      <button
        ref={ref}
        className={combinedClassName}
        {...props}
      >
        {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" />}
        {children}
        {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 shrink-0" />}
      </button>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
