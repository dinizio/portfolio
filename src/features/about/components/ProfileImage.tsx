import React from "react";
import Image from "next/image";
import portrait from "../mateo-aleman-portrait.avif";

interface ProfileImageProps {
  className?: string;
}

export function ProfileImage({ className = "" }: ProfileImageProps) {
  return (
    <div className={`relative overflow-hidden select-none pointer-events-none ${className}`}>
      <Image
        src={portrait}
        alt="Portrait of Mateo Aleman"
        fill
        priority
        sizes="(max-width: 1024px) 320px, 280px"
        className="object-contain"
      />
    </div>
  );
}