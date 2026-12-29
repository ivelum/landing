---
title: 'Hiring software developers before and after AI'
description: 'How we hire software developers in the AI era: no CVs, no live coding, 1 in 5 candidates caught using AI, and a take-home task where AI is required.'
author: Denis Stebunov
thumbnail: thumbnail.png
date: 2026-12-23T10:28:00+0200
aliases:
  - /blog/hiring-developers-before-and-after-ai/
---

{{< youtube id="RFDJJzZzU5M" title="Hiring in the AI era: What has actually changed // BuildStuff 2026" >}}

---

This is a story of how hiring evolved in our company with the rise of AI. It
begins in 2024. Back then, there was a pause in our hiring for several months.
When we resumed it and opened new positions, the landscape had already changed.
AI was rapidly gaining traction, and we were wondering what it means for hiring
software developers. What do we need to change?

For context, here’s how our hiring pipeline looked before AI:

![Hiring software developers: our pipeline before AI](hiring-pipeline-before-AI.png)

We posted a developer job, which links to the application form. The application
form asked a few specific questions that are important for us, like how many
years of experience you have, your GitHub profile, etc. Note that the
application form didn’t ask you to upload a CV and didn’t even have an option
to do so (I’ll explain why later). Next, there goes a quick screening with our
HR. After that, a candidate could be invited for a technical interview. If the
interview goes well, we then ask the candidate to complete a take-home
challenge. The challenge is basically a system design task. We ask the
candidate to design a system and dive into some details, but not to build the
whole thing, because that would be too much. Finally, the last interview is the
discussion of this work.

When we were about to open new developer positions, we had four specific
concerns:

- **Flood of AI-generated CVs and applications.** Should we change how we do
  initial candidate screening?
- **AI-assisted cheating on interviews.** Multiple stories posted online,
  proving that at least some people tried it.
- **Our take-home challenge could be solved with AI,** which raised a concern
  about how useful it would be in this new reality.
- **New job requirements.** The developer job was changing, and we thought we
  might need to change something in the requirements as well.

So let’s go through them one by one and see how we’ve handled them over the
last couple of years. But first, let’s look at our new hiring pipeline.

## Hiring pipeline: before and after

Here are our old and new hiring pipelines side-by-side, before and after AI:

![Hiring pipeline for software developers before and after AI](hiring-pipeline-before-and-after.png)

Noticed something? Yep, they look identical, with the same steps. However, we
made some important changes under the hood, in particular, in the technical
interviews and the take-home task.

## AI-generated CVs and applications

With this one, we were lucky, because we didn’t have to change anything. We
stopped relying on CVs many years ago because we thought there was not much
signal there. We’ve seen some very talented engineers whose CVs were, quite
frankly, not impressive, and the opposite: a very nice-looking CV, but the
candidate was mediocre, at best.

Today, the developer job market has changed. Sometimes, people spend months
in an active search to get their first job offer. They have plenty of time to
polish their CVs, and they can certainly use AI. So, we assume all CVs are
basically perfect now… which makes them even less useful! There was not much
signal there before, and now it approaches zero.

Instead of CVs, we rely on the application form and quick screening with our
HR, where we can ask specific questions that are important for us. It gives us
enough information to decide whether we want to invite the candidate for an
interview or not.

## AI cheating in technical interviews

Of course, we knew that AI-assisted cheating is a thing, but we didn’t realize
how widespread it is. I thought that maybe one person out of a few dozen would
try to cheat with AI. But I was wrong. I don’t have exact numbers, but in our
interviews it was approximately one out of five.

I suspect it could be even worse, because we tried to eliminate the reasons
that might push people toward cheating. There’s no live coding on our
interviews, and we are not asking about algorithms and not relying on tricky
technical questions. We announce it all in advance, right on the job
description page, but it turns out that some people would still try to use AI
in our interviews. If we have a strong suspicion that that’s the case, we do
not proceed with such a candidate any further.

## Technical interviews without live coding

We want our interviews to be closer to real life, which is why there’s no live
coding, and we do not ask about algorithms. No one expects developers to write
code on the spot while the client is watching them. And I have never, ever
inverted a binary tree in a real commercial project in my whole career. I’m not
saying that big tech companies like Google or Amazon are doing it all wrong,
of course not. They have perfectly valid reasons to organize their interviews
like they do, but these reasons relate to the company scale and how they
operate. We’re not a big company, and we do not have challenges that big
companies have.

For our positions, it makes more sense to talk about the candidate’s experience.
Since we are hiring middle-to-senior engineers, they have certainly worked on
some other projects before, and their experience is quite an interesting topic
to discuss. We’d love to explore the details: What challenges did they face,
and how did they address them? What tradeoffs were involved? What worked well
and what didn't?

When we talk about technology, we prefer open-ended, broad questions instead
of narrow and specific ones. For example, we may ask which technologies the
candidate likes most and why, or ask to share some tips and tricks based on
their experience. All of that, combined with discussion of the candidate’s
experience and the questions they’re willing to ask about our projects gives
us a pretty solid understanding of what the candidate is up to.

## Surprisingly useful AI-based assignment

Before AI, our take-home challenge was a system design task. We asked people
to design a system while diving into some details but not building a whole
working prototype, because that would be too much. However, that would be too
much if done manually. With AI, it’s absolutely doable within a few hours,
including all necessary iterations to make it look decent. So we did exactly
that: We required that people use AI and build a working prototype. And it
worked brilliantly!

This challenge is more difficult than it seems, and it’s not because it’s hard
to build a working prototype. In fact, you can one-shot it with almost any
modern coding model. But making it actually good, understanding how it works
internally, and being able to explain all the tradeoffs is another story. Very
few people could do it well, and when they did, it was a strong signal for us.

## Code review challenge that actually worked

This AI-based assignment was the first code review challenge that actually
worked in our company. Even in the AI era, we expect developers to be fully
responsible for the code they produced and understand the internals. However,
not too many developers can do it well. Historically, most of them were never
good at code reviews, preferring to write the code themselves rather than
looking at someone else’s code. But for a developer role at ivelum, it’s
paramount. If the candidate doesn’t understand the code their AI agent produced,
they’re not fit for this role.

We tried code review challenges in the past, asking candidates to review the
code we provided, but it never worked well. To do a quality code review, the
candidate needs a lot of context: What this project is about, why this task
exists, how it fits into the overall system, etc. If it’s our code, there’s
simply not enough time during the interview to dive into all of the details.
However, when we talk about the code the candidate produced themselves together
with their AI agent, it’s precisely the right conditions that perfectly match
their future work.

## New requirements: Full-stack Developer 2.0

For more than a decade, we hired almost exclusively
[full-stack developers](/blog/why-go-full-stack/). It
wasn’t easy to find highly qualified full-stack developers, but we felt like
it was worth it, because the benefits were so obvious to us. For one, they work
significantly faster than teams consisting of narrow specialists. If you ever
experienced that back-and-forth between backend developers, frontend developers,
operations, and QA, working with full-stack developers feels like night and
day. And it’s not just faster. When one person works on a feature from start to
finish, it encourages product thinking, which in turn results in better product
quality.

AI lowers the barrier to becoming a full-stack developer. I’ve seen backend
developers who were reluctant to work on the front end before, because it was
too messy and complicated. But now, with AI, it is suddenly manageable. I’ve
seen web developers who are building their first mobile app, and it was decent.
I’ve seen developers trying out new programming languages they had never used
before, and it wasn’t too bad either. So, if anyone wants to switch to
full-stack development, now it’s easier to do it than ever.

But what do full-stack developers do, those who were already full-stack before
AI? Well, they have an opportunity to expand even further. This is what we call
[Full-stack Developer 2.0](/blog/developers-2.0/): One person who can work on
product, design, engineering, and security.

![Full-stack Developer 2.0](full-stack-developer-20.png)

Doing it all professionally is a very high bar, although not impossible. In
fact, such people existed long before AI. Maybe you’ve heard about the
[Indie Hackers >](https://www.indiehackers.com) community, which consists of
people who build their product themselves, wearing all possible hats in the
process. Some of them are very successful. Now, with the help of AI, more
people can become "indie hackers," and it’s not just solopreneurs. We see the
same happening in the enterprise environment; we see it in our company.

When we can write the code much faster, something else becomes a bottleneck,
and for most teams it’s steps that humans need to take. Code reviews,
approvals, deciding what needs to be built: it all can be significantly
optimized when one person owns a product or a feature from start to finish.
We’re making a big bet on this, and the first results from our clients are
overwhelmingly positive.

## Hiring followed by training

We cannot rely solely on hiring to find great candidates for this role, at
least not today. Similar positions have already started to appear on the job
market, but they are still very new, and ideal candidates who indeed check all
the boxes are extremely rare.

So we have to complement hiring with our internal training. We find people who
are very motivated and as close to our perfect candidate as reasonably possible,
and then help them develop the skills that need improvement. They can only
achieve this through practice, so we let them work on our internal startups
and own features from start to finish. They do competitor research, make
product decisions, come up with the designs, build it, own quality and
security, and handle user feedback. We provide them with coaching and
constantly evaluate the quality of their work. For example, we have
a professional designer who works exclusively with developers, helping them
strengthen their design skills.


## Bottom line

While our hiring pipeline looks the same on the surface, AI has actually
changed the way we hire developers. We say YES to:

- **New job requirements**: see the
  [Full-stack Developer 2.0](#new-requirements-full-stack-developer-20) above.
- **Discussing experience**: one of the best ways to learn more about the
  candidate.
- **AI take-home challenges**: proved to be a very strong signal.

… and we say NO to:

- **CVs**: there’s not much signal there, especially these days when they’re all
  polished with AI.
- **Live coding**: it’s not how developers work in real life.
- **Algorithms**: maybe it makes sense for some, but not for us.

It doesn't mean that everyone should do the same. Despite all the improvements
we made and the abundance of candidates on today's job market, hiring for our
Full-stack Developer 2.0 role remains difficult because the bar is really high.
If you need to fill up developer positions in your company quickly, you may want
to stick to more traditional job descriptions, like separate roles for product
managers, designers, and developers.

Alternatively, if you need such a superhero for your project who can do it
all, and you need it today, we have some very talented folks available. Feel
free to [reach out](/contact/) 🙂
