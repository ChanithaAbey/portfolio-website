# Revision 2 notes

Decisions that `BRIEF-v2.md` does not cover, and the acceptance results (section 13).

## Decisions

### Step 1: clean-up

- **Section ids.** The home anchors are now `#about`, `#achievements`, `#projects`, `#experience`, `#skills` and `#contact`, matching the nav labels. The old `#feats` and `#work` ids are gone. Case study "Back to all projects" links point to `/#projects`.
- **`/cv` heading.** No visible heading read "Recruiter view"; that wording was in the page description and the old switch. The page title is "CV" and the description no longer mentions recruiters. The `<h1>` stays the name in Ruigslay, as section 10.6 asks.
- **CV kicker line.** The old `SWE | FinTech | AI&ML | Data Sci` tagline is deleted. `/cv` and the social card use the hero lines instead.
- **Credentials marquee.** The proof strip under the hero is removed. The hero hands straight over to About (section 4).
- **Letters.** `proofDocs` is renamed `letters`. Each letter link reads "Letter (PDF)" next to its achievement, and names the letter in full on `/cv` education.
- **Skills.** The "Certified" group is no longer a skill group. Certifications render as their own quiet list (section 10.3).
