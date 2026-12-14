"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from "lucide-react";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      closeButton
      className="toaster group"
      icons={{
        success: (
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#1E352D]/10 text-[#1E352D]">
            <CircleCheckIcon className="size-4" />
          </span>
        ),
        info: (
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#5B6049]/10 text-[#5B6049]">
            <InfoIcon className="size-4" />
          </span>
        ),
        warning: (
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-amber-500/10 text-amber-700">
            <TriangleAlertIcon className="size-4" />
          </span>
        ),
        error: (
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#B44848]/10 text-[#B44848]">
            <OctagonXIcon className="size-4" />
          </span>
        ),
        loading: (
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#5B6049]/10 text-[#5B6049]">
            <Loader2Icon className="size-4 animate-spin" />
          </span>
        ),
      }}
      toastOptions={{
        classNames: {
          toast:
            "!rounded-2xl !border !border-[#E8EAE6] !bg-white !px-4 !py-3.5 !text-sm !font-medium !text-[#181B19] !shadow-[0_20px_50px_-18px_rgba(24,27,25,0.18)]",
          title: "!text-sm !font-medium !text-[#181B19]",
          description: "!text-xs !text-[#646A66]",
          closeButton:
            "!border !border-[#E8EAE6] !bg-white !text-[#646A66] hover:!bg-[#F4F5F2] hover:!text-[#181B19]",
          actionButton:
            "!rounded-full !bg-[#1E352D] !px-3.5 !py-1.5 !text-xs !font-medium !text-white",
          cancelButton:
            "!rounded-full !bg-[#F4F5F2] !px-3.5 !py-1.5 !text-xs !font-medium !text-[#181B19]",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
