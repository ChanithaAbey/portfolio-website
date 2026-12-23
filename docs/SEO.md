# SEO

## Cloudflare settings

Checked live on 14 December 2026: `www.chanitha.com` and `http://` both answer 200 instead of redirecting, and a trailing slash answers 308 (Next.js's own redirect). Unknown paths already return real 404s, and the live robots.txt matches the origin file.

In Cloudflare, select chanitha.com, then Rules → Overview → Create rule → Redirect Rule. Add these two rules in this order, ahead of any broader redirects. For each one choose Custom filter expression and Dynamic, status code 301, and turn on Preserve query string. The apex and www records must be proxied (orange cloud).

**1. Remove the trailing slash**

Filter:

```
(http.host in {"chanitha.com" "www.chanitha.com"} and http.request.method in {"GET" "HEAD"} and http.request.uri.path ne "/" and ends_with(http.request.uri.path, "/"))
```

Target:

```
wildcard_replace(http.request.uri.path, "/*/", "https://chanitha.com/${1}")
```

**2. One host and scheme**

Filter:

```
(http.host in {"chanitha.com" "www.chanitha.com"} and http.request.method in {"GET" "HEAD"} and (http.host eq "www.chanitha.com" or not ssl))
```

Target:

```
concat("https://chanitha.com", http.request.uri.path)
```

After both: `http://www.chanitha.com/cv/?v=1` → `https://chanitha.com/cv?v=1` in one 301, `https://chanitha.com/cv/` → `https://chanitha.com/cv`, and `https://chanitha.com/` stays 200.

Security → Settings → Bot traffic: keep the Search and Agent crawler policies on Allow; the Training policy is your choice. If managed robots.txt or Bot Preference Sync is on, open the live /robots.txt afterwards and check it hasn't added blocks you don't want.

## Structured data

Every indexable page passed Google's Rich Results Test with no errors on 14 December 2026 (`/`, `/cv`, `/privacy` and the five case studies). The only warnings were optional fields: dates without a timezone and optional article fields. Re-test after changing lib/seo.ts or content/profile.ts.

## Chanitha's off-site checklist (not for the coding agent)

Do these once the SEO changes are deployed. The off-site steps matter as much as the code: Google decides which result is "Chanitha Abeygunawardena" largely from which sites agree with each other and link to each other.

1. Google Search Console: add a Domain property for chanitha.com and verify with the DNS TXT record in Cloudflare (covers www and http too). Submit `https://chanitha.com/sitemap.xml`. Use URL Inspection on `/`, `/cv` and each case study, check the rendered HTML shows the full page, then Request Indexing. Check the setting that controls whether the site can appear in Google's generative AI features is left on.
2. Bing Webmaster Tools: import the site from Search Console (one click) and submit the sitemap. Bing also feeds ChatGPT search and Copilot. In Cloudflare, turn on Crawler Hints so Bing gets IndexNow pings when pages change.
3. Cloudflare AI bot settings (Security settings): leave Search and Agent crawlers allowed. Training is your choice. If managed robots.txt is on, open the live /robots.txt and check it hasn't added blocks you don't want.
4. Link the site from every profile, with the same name each time:
   - LinkedIn: Contact info → Website (type "Portfolio"), and a Featured link to chanitha.com. Consider "Chanitha Abeygunawardena" as the display name there if it isn't already.
   - GitHub: profile Website field, plus a link in your profile README.
   - Devpost, Opti5 Labs team page, Scarlet Fellows profile, IEEE IIT pages, Handshake, Kaggle, Google Developer profile, and any hackathon or award pages that list you. Ask organisers to link your name to chanitha.com where they list winners.
   - The Opti5 Labs site linking to chanitha.com from a founder bio is one of the strongest signals you control.
5. Refresh the link previews once the new card is live. LinkedIn caches them: paste https://chanitha.com into LinkedIn's Post Inspector (linkedin.com/post-inspector) to re-scrape it. If your LinkedIn Featured link still says "Personal Portfolio", that title is saved on the Featured item itself: edit it or remove and re-add the link. WhatsApp caches per link for a while; to test straight away, share https://chanitha.com/?v=2 once.
6. Use the same name form everywhere: "Chanitha Abeygunawardena". Mixed spellings split the signal.
7. Add each new profile URL to the `sameAs` list in content/profile.ts, so the site and the profiles point at each other.
8. After two to four weeks, search the four name forms in a private window and check Search Console's Performance report for those queries. If a knowledge panel appears, claim it through Google's "Claim this knowledge panel" flow, verifying with your Google account linked to Search Console.
9. Keep facts current: when something new happens (an award, a merged PR, a new role), update the site first, then LinkedIn. AI answers repeat what the most consistent sources say.
10. Open the LinkedIn About and the GitHub profile README with the first summary paragraph from About on the site (`whoHeIs` in content/profile.ts), in the first person if you prefer, with the same facts. AI answers lean on what several sources agree on.
11. After the new About copy goes live, use Request Indexing for `/` and `/cv` in Google Search Console, and submit both in Bing Webmaster Tools.
12. Put anything AI answers should know in the visible text. Google says it needs no special markup and does not use `llms.txt` for its AI answers, so the text on the page matters most there: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide

What to expect: for "Chanitha Abeygunawardena", a well-linked personal domain with matching structured data usually reaches first place within a few weeks, because almost nothing else competes for those exact names. For "Chanitha" alone it is harder: other people share the first name, and Google picks results for one-word queries from broad signals you can only influence, not control. No one can guarantee ranking above LinkedIn and GitHub or set what an AI overview says. The steps above make both far more likely.
