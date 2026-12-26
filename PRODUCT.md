# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People in and around Cookeville, TN looking for karate or kickboxing training for themselves, for their children, or ideally both. Parents and adult students are one audience, and a household that trains together is the best outcome.

## Product Purpose

The website of Rains Martial Arts, a martial arts studio. It explains the programs, class times, coaches and price, and takes free trial bookings. Every program page leads to a booking form; texting the studio is the fallback for people who aren't ready to book.

## Positioning

- The owners teach. Co-founders and co-head coaches William Rains and Charles Reece coach the classes themselves.
- The coaches have the credentials: William is an IKF World Champion and 3rd Degree Black Belt who studied in Thailand; Charles is a 5th Degree Black Belt with over 50 years of experience.
- Beginners are expected and looked after: patient coaching, no experience needed, first 3 classes free.

## Operating Context

- Address: 1227 N Washington Ave, Suite 201, Cookeville, TN 38501, upstairs from Irrationale. Phone and text: (931) 644-9963.
- Programs: Young Warriors (ages 4 to 7), Kids Karate, Kids Kickboxing, Karate (All Ages, 8+), Women's Kickboxing, Adult Kickboxing & Muay Thai, Fight Night, Private Lessons.
- Fight Night is Friday kickboxing sparring, 7:00 to 9:00 PM. It's drop in and nobody needs clearance first (confirmed by William, December 2026).
- Class times live in the page HTML and change over time. Read them from the pages, not from this file.

## Capabilities and Constraints

- Plain HTML pages sharing `site.css` and `site.js`, with no build step. Netlify functions live in `netlify/functions/`.
- Trial forms ask for the booker's age, and for the child's name and age when booking for a child.
- Trial forms skip closed days through `closures.js`: holidays, plus Putnam County Schools weather closings.
- Membership is $100 a month, one price for every student, on a 3 month agreement. The first 3 classes are free before signing anything.
- The January special (first month $50) was taken off the site on December 26, 2026 because it isn't ready. William likes how it looked and may bring it back: the strip on every page, the home page pop-up and the $50 box by pricing are all in commit 976f53c. Do not put it back until he says so, and update the dates when you do.
- One membership covers unlimited group classes in every program, Fight Night included. Private lessons are not included (confirmed by William, December 2026).
- Fight Night is $10 to drop in for non-members (confirmed by William, December 2026).

## Brand Commitments

- Name: Rains Martial Arts, shortened to RMA.
- Existing logo files are in `images/` and the project root.

## Evidence on Hand

- Google rating of 5.0 from 9 reviews, as shown on the home page. Check the current count before restating it.
- Three member quotes on the home page.
- Real studio, class, competition and coach photos in `images/`; hero video in `videos/`; `Parents-Guide-RMA.pdf`.
- Never invent testimonials, student counts, results or credentials.

## Product Principles

1. Serve the person booking for themselves and the parent booking for a child equally well.
2. Show who teaches. William and Charles are the reason to choose this studio.
3. Pair credentials with reassurance, so a champion coach never reads as "not for beginners".
4. Make the free trial the easy next step, with a text message as the low-pressure alternative.
