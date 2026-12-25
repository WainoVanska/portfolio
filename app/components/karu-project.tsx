"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FocusEvent } from "react";

// Same card behaviour as The Observatory (see AGENTS.md interaction rules). The card links to the public guest
// demo (the repository is private).
export function KaruProject() {
  const cardRef = useRef<HTMLAnchorElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const startVideo = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const video = videoRef.current;
    if (!video) {
      return;
    }

    setIsPlaying(true);
    void video.play().catch(() => {
      setIsPlaying(false);
    });
  };

  const stopVideo = () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    setIsPlaying(false);
    video.pause();
    video.currentTime = 0;
  };

  const startPointerVideo = () => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      startVideo();
    }
  };

  const stopPointerVideo = () => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      stopVideo();
    }
  };

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      stopVideo();
    }
  };

  useEffect(() => {
    const card = cardRef.current;
    const video = videoRef.current;

    if (!card || !video || typeof IntersectionObserver === "undefined") {
      return;
    }

    const mobileQuery = window.matchMedia(
      "(hover: none) and (pointer: coarse)"
    );
    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const connection = (
      navigator as Navigator & {
        connection?: { saveData?: boolean };
      }
    ).connection;

    if (
      !mobileQuery.matches ||
      reducedMotionQuery.matches ||
      connection?.saveData
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
          setIsPlaying(true);
          void video.play().catch(() => {
            setIsPlaying(false);
          });
          return;
        }

        setIsPlaying(false);
        video.pause();
      },
      { threshold: [0, 0.45] }
    );

    observer.observe(card);

    return () => {
      observer.disconnect();
      video.pause();
    };
  }, []);

  return (
    <article
      className="project-entry"
      onPointerEnter={startPointerVideo}
      onPointerLeave={stopPointerVideo}
      onFocus={startVideo}
      onBlur={handleBlur}
    >
      <a
        ref={cardRef}
        className="project-card"
        href="https://karu-demo.vercel.app"
        target="_blank"
        rel="noreferrer"
        aria-labelledby="karu-title"
        aria-describedby="karu-summary"
      >
        <div className="project-media" aria-hidden="true">
          {/* Laptop poster 16:10; up to 620px, where the card becomes 440px tall, the 4:5 phone poster and clip.
              Both are recorded from the demo with scripts/record-karu.mjs. */}
          <picture>
            <source media="(max-width: 620px)" srcSet="/media/karu_poster_phone.jpg" />
            <Image
              className="project-poster karu-poster"
              src="/media/karu_poster.jpg"
              alt=""
              width={1280}
              height={800}
              unoptimized
            />
          </picture>
          <video
            ref={videoRef}
            className={`project-video karu-poster${isPlaying ? " is-playing" : ""}`}
            muted
            loop
            playsInline
            preload="metadata"
          >
            <source media="(max-width: 620px)" src="/media/karu_showcase_phone.mp4" type="video/mp4" />
            <source src="/media/karu_showcase.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="project-card-content">
          <div className="project-heading">
            <h2 id="karu-title">karu</h2>
            <p className="project-subtitle">Japanese Vocabulary App</p>
          </div>

          <div className="project-tools" aria-label="Demo">
            <span
              className="project-glsl-mark project-repo"
              role="img"
              aria-label="Try the demo"
              title="Try the demo"
            >
              Try the demo
              <span className="external-link-arrow" aria-hidden="true">↗</span>
            </span>
          </div>
        </div>
      </a>

      <section className="project-writeup" aria-labelledby="karu-writeup-title">
        <div className="project-writeup-inner">
          <h3 id="karu-writeup-title">Description</h3>

          <p id="karu-summary">
            karu teaches beginners the 5,000 most useful Japanese words. Guess
            a word, show the answer, rate it Again or Good, and FSRS schedules
            the next review. It runs on the web, in a Chrome side panel and on
            Android (in progress), works offline and syncs between devices.
          </p>

          <p>
            The karu 5000 deck is ranked by frequency in 175 million words of
            subtitles, novels, web pages and social posts. I tested it against
            five popular decks on five kinds of text it was not built from.
            With the same number of words, karu covered more every time: its
            first 1,500 cover 73% of everyday sentences and 47% of Wikipedia,
            against 69% and 33% for Kaishi 1.5k. You can try the same check on{" "}
            <a
              href="https://karu-demo.vercel.app/#coverage"
              target="_blank"
              rel="noreferrer"
            >
              a Japanese Wikipedia article in the demo
            </a>
            .
          </p>

          <p>
            I designed the product and its architecture, and built karu by
            directing AI coding tools that wrote the code. Automated tests cover
            scheduling, sync and Anki import, and I verified account isolation
            and backup restores myself with SQL.
          </p>

          <div className="project-information">
            <dl>
              <div>
                <dt>Duration</dt>
                <dd>July 2026 – present</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>Product design, architecture, review and testing</dd>
              </div>
              <div>
                <dt>Built with</dt>
                <dd>AI coding tools (Claude Code), directed and reviewed by me</dd>
              </div>
              <div>
                <dt>Stack</dt>
                <dd>React, TypeScript, Supabase, IndexedDB, FSRS</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>In development. The demo shows the new Android design with 40 words.</dd>
              </div>
              <div>
                <dt>Team</dt>
                <dd>Solo project</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </article>
  );
}
