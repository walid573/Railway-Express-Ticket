"use client"

import Image from "next/image"
import Link from "next/link"
import { motion, useReducedMotion, type Variants } from "motion/react"
import { Check } from "lucide-react"

import { TicketSearchWrapper } from "@/components/ticket-search-wrapper"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const easeOut = [0.23, 1, 0.32, 1] as const

export function Hero() {
  const reduceMotion = useReducedMotion()

  const rise: Variants = {
    hidden: {
      opacity: 0,
      transform: reduceMotion ? "none" : "translateY(16px)",
    },
    visible: {
      opacity: 1,
      transform: "translateY(0px)",
      transition: { duration: reduceMotion ? 0.18 : 0.55, ease: easeOut },
    },
  }

  const imageIn: Variants = {
    hidden: {
      opacity: 0,
      transform: reduceMotion ? "none" : "translateY(12px) scale(0.97)",
    },
    visible: {
      opacity: 1,
      transform: "translateY(0px) scale(1)",
      transition: { duration: reduceMotion ? 0.18 : 0.7, ease: easeOut },
    },
  }

  const boardIn: Variants = {
    hidden: {
      opacity: 0,
      transform: reduceMotion ? "none" : "translateY(10px)",
    },
    visible: {
      opacity: 1,
      transform: "translateY(0px)",
      transition: {
        duration: reduceMotion ? 0.18 : 0.45,
        ease: easeOut,
        delay: reduceMotion ? 0 : 0.5,
      },
    },
  }

  const sequence: Variants = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: reduceMotion ? 0 : 0.1,
        staggerChildren: reduceMotion ? 0 : 0.07,
      },
    },
  }

  return (
    <section
      aria-labelledby="hero-heading"
      className="border-b border-border bg-background"
    >
      <div className="mx-auto max-w-[1200px] px-4 pb-10 pt-12 md:px-8 md:pb-12 md:pt-20">
        <motion.div
          variants={sequence}
          initial="hidden"
          animate="visible"
          className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16"
        >
          <div className="min-w-0">
            <motion.p
              variants={rise}
              className="flex items-center gap-3 text-xs font-semibold tracking-[0.1em] text-primary"
            >
              <span aria-hidden="true" className="h-px w-8 bg-primary" />
              Your journey starts here
            </motion.p>

            <motion.h1
              variants={rise}
              id="hero-heading"
              className="mt-5 font-heading text-[clamp(2.5rem,5.2vw,4rem)] font-bold leading-[1.06] tracking-[-0.035em] text-foreground"
            >
              Travel smarter.
              <br />
              Arrive better.
            </motion.h1>

            <motion.p
              variants={rise}
              className="mt-6 max-w-[48ch] text-base leading-7 text-muted-foreground md:text-lg"
            >
              Book your train tickets with ease. Discover routes, compare
              schedules, and enjoy a smoother journey from departure to arrival.
            </motion.p>

            <motion.div
              variants={rise}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link
                href="#ticket-search"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "min-h-11 rounded-[6px] bg-primary px-5 text-sm font-semibold text-white transition-colors duration-100 hover:bg-[var(--primary-hover)]"
                )}
              >
                Search trains
              </Link>
              <Link
                href="#"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "min-h-11 rounded-[6px] border-border bg-white px-5 text-sm font-semibold text-foreground transition-colors duration-100 hover:bg-secondary"
                )}
              >
                View my bookings
              </Link>
            </motion.div>

            <motion.p
              variants={rise}
              className="mt-8 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
            >
              <Check
                aria-hidden="true"
                className="size-4 shrink-0 text-success"
              />
              <span className="inline-flex items-center gap-2">
                Simple booking <span aria-hidden="true">·</span> Clear schedules
              </span>
              <span className="inline-flex items-center gap-2">
                <span aria-hidden="true">·</span> Secure payments
              </span>
            </motion.p>
          </div>

          <motion.div variants={imageIn} className="min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-white">
              <Image
                src="/train-hero.jpg"
                alt="A silver and blue high-speed passenger train alongside a modern station platform"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover"
              />
              <motion.div
                variants={boardIn}
                className="absolute bottom-4 left-4 flex items-center gap-3 rounded-[6px] border border-border bg-white px-3 py-2"
              >
                <span className="font-mono text-xl font-semibold tabular-nums text-foreground">
                  08:42
                </span>
                <span aria-hidden="true" className="h-8 w-px bg-border" />
                <span className="flex flex-col gap-0.5">
                  <span className="text-[11px] text-muted-foreground">
                    Next departure
                  </span>
                  <span className="text-xs font-semibold text-foreground">
                    Platform 2
                  </span>
                </span>
                <span className="ml-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-success">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-success"
                  />
                  On time
                </span>
              </motion.div>
            </div>
            <p className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[11px] tabular-nums text-muted-foreground">
              <span>Next departure 08:42, platform 2</span>
              <a
                href="https://commons.wikimedia.org/wiki/File:20260517-China_Railway_High_Speed_op_station_in_Shanghai_(55309467886).jpg"
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-2 transition-colors duration-100 hover:text-foreground hover:underline"
              >
                Photo: risastla / CC BY-SA 4.0
              </a>
            </p>
          </motion.div>

          <motion.div variants={rise} className="min-w-0 lg:col-span-2">
            <TicketSearchWrapper />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
