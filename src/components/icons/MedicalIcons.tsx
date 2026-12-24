import React, { useId } from "react";
import type { SubjectMeta } from "@/types/curriculum";

interface IconProps {
  className?: string;
  strokeWidth?: number;
}

export function BrandMark({ className = "h-6 w-6" }: IconProps) {
  const uid = useId().replace(/:/g, "");
  const strokeGradId = `medglass-brain-stroke-${uid}`;
  const fillGradId = `medglass-brain-fill-${uid}`;

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={strokeGradId}
          x1="3"
          y1="3"
          x2="29"
          y2="29"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="var(--brain-cyan, #0284c7)" />
          <stop offset="48%" stopColor="var(--brain-sapphire, #2563eb)" />
          <stop offset="84%" stopColor="var(--brain-violet, #8b5cf6)" />
          <stop offset="100%" stopColor="var(--brain-rose, #f472b6)" />
        </linearGradient>
        <linearGradient
          id={fillGradId}
          x1="3"
          y1="3"
          x2="29"
          y2="29"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.14" />
          <stop offset="56%" stopColor="#8B5CF6" stopOpacity="0.13" />
          <stop offset="100%" stopColor="#F472B6" stopOpacity="0.09" />
        </linearGradient>
      </defs>
      <rect
        x="2.5"
        y="2.5"
        width="27"
        height="27"
        rx="9"
        fill={`url(#${fillGradId})`}
        stroke={`url(#${strokeGradId})`}
        strokeWidth="1.5"
      />
      <path
        d="M16 8.5V23.5M8.5 16H23.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle
        cx="16"
        cy="16"
        r="3.25"
        className="fill-white dark:fill-[#090D18]"
        stroke={`url(#${strokeGradId})`}
        strokeWidth="1.65"
      />
    </svg>
  );
}

export function EcgIcon({ className = "h-6 w-6", strokeWidth = 1.9 }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M2.5 15.2H7.2L9.4 10.2L12.6 21.4L16.3 6.6L19.1 17.5L21 15.2H25.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="25.5" cy="15.2" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function BoneIcon({ className = "h-6 w-6", strokeWidth = 1.85 }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M17.9 10.1L10.1 17.9M18.6 5.2C20.2 5.2 21.4 6.4 21.4 7.9C21.4 8.3 21.3 8.7 21.1 9C22.2 9.4 23 10.4 23 11.7C23 13.3 21.7 14.5 20.1 14.5C19.2 14.5 18.4 14.1 17.9 13.5L13.5 17.9C14.1 18.4 14.5 19.2 14.5 20.1C14.5 21.7 13.3 23 11.7 23C10.4 23 9.4 22.2 9 21.1C8.7 21.3 8.3 21.4 7.9 21.4C6.4 21.4 5.2 20.2 5.2 18.6C5.2 17.4 5.9 16.4 6.9 16C6.4 15.5 6.1 14.7 6.1 13.9C6.1 12.4 7.3 11.1 8.9 11.1C9.8 11.1 10.5 11.5 11.1 12.1L15.4 7.8C15.1 7.4 14.9 6.8 14.9 6.2C14.9 5.6 15.1 5.2 15.4 4.9"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.4 7.8C15.7 6.3 17 5.2 18.6 5.2"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MoleculeIcon({ className = "h-6 w-6", strokeWidth = 1.8 }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <polygon
        points="14,6.4 20.4,10.1 20.4,17.5 14,21.2 7.6,17.5 7.6,10.1"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <path
        d="M14 2.8V6.4M20.4 10.1L23.7 8.2M20.4 17.5L23.7 19.4M7.6 17.5L4.3 19.4"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <circle cx="14" cy="13.8" r="2.7" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="14" cy="2.8" r="1.4" fill="currentColor" />
      <circle cx="24.2" cy="7.9" r="1.4" fill="currentColor" />
      <circle cx="24.2" cy="19.7" r="1.4" fill="currentColor" />
      <circle cx="3.8" cy="19.7" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function MicroscopeIcon({ className = "h-6 w-6", strokeWidth = 1.8 }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12.2 4.2L15.6 5.4L12.7 13.7L9.3 12.5L12.2 4.2Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <path
        d="M13.9 9.5C18.2 10.1 21 13.5 21 17.8C21 20.4 19.4 22.6 17 23.6"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M7.2 17.6H15.8"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d="M5.5 23.6H22.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <circle cx="14.2" cy="9.6" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function SubjectIcon({
  iconKey,
  className = "h-6 w-6",
}: {
  iconKey: SubjectMeta["iconKey"];
  className?: string;
}) {
  switch (iconKey) {
    case "ecg":
      return <EcgIcon className={className} />;
    case "bone":
      return <BoneIcon className={className} />;
    case "molecule":
      return <MoleculeIcon className={className} />;
    case "microscope":
      return <MicroscopeIcon className={className} />;
  }
}
