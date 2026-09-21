"use client";

import { Backdrop } from "@mui/material";
import Image, { ImageProps } from "next/image";
import { useState } from "react";

export function ImageView({ src, alt, ...props }: ImageProps) {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <div>
      <Image {...props} src={src} alt={alt} onClick={() => setOpen(true)} />
      <Backdrop
        open={open}
        onClick={() => setOpen(false)}
        sx={(theme) => ({ zIndex: theme.zIndex.drawer + 1 })} // Over sidebar.
      >
        {/* show image with its original width/height */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src as string}
          sizes="80vw"
          className="max-h-[80vh] max-w-[80vw]"
          alt={alt}
        />
      </Backdrop>
    </div>
  );
}
