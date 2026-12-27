"use client";

import { Fragment } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";

export default function Home() {
  const features = [
    {
      title: "ENCRYPTION",
      buttonText: "ENCRYPT",
      href: "/encrypt",
      description:
        "Secure your text using a custom key. Keeps formatting fully intact.",
    },
    {
      title: "DECRYPTION",
      buttonText: "DECRYPT",
      href: "/decrypt",
      description:
        "Unlock encrypted text with your key. Recover the original message.",
    },
    {
      title: "ATTACK",
      buttonText: "ATTACK",
      href: "/attack",
      description:
        "Run a Frequency Analysis Attack on ciphertext patterns. Reveal likely key substitutions.",
    },
    {
      title: "COMPARISON",
      buttonText: "COMPARE",
      href: "/report",
      description:
        "Compile insights into a clean summary. Export a ready-to-submit report.",
    },
  ];

  return (
    <>
      <Header animation />
      <main className="flex flex-col justify-evenly items-center gap-6 md:gap-8 px-4 sm:px-6 py-4 md:py-6 min-h-[calc(100vh-9rem)] w-full">
        <div className="flex flex-col justify-center items-center gap-4 text-center max-w-6xl">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight leading-tight">
            A complete toolkit for Cryptography
          </h1>
          <h2 className="flex flex-wrap justify-center items-center gap-2 text-xs sm:text-sm font-semibold">
            <span className="font-sans">Supported Ciphers:</span>
            {[
              "Caesar",
              "Permutation",
              "Playfair (8x8)",
              "Hill (2x2)",
              "Vigenère",
              "RC5",
              "DES",
              "AES",
            ].map((cipher, index) => (
              <Fragment key={cipher}>
                {index > 0 && (
                  <span className="text-muted-foreground select-none">•</span>
                )}
                <Badge
                  variant="secondary"
                  className="text-xs font-medium border-border rounded-sm px-2 py-0.5 text-primary bg-card"
                >
                  {cipher}
                </Badge>
              </Fragment>
            ))}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-6xl">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <CardHeader>
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription className="mt-1 text-sm">
                  {feature.description}
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <Button
                  variant="default"
                  asChild
                  className="w-full text-sm font-semibold tracking-wider"
                >
                  <Link href={feature.href}>{feature.buttonText}</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </main>
    </>
  );
}
