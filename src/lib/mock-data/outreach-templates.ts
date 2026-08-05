import type { OutreachTemplate } from "@/lib/types";

export const outreachTemplates: OutreachTemplate[] = [
  {
    id: "ot-oss",
    playId: "oss-champion-outreach",
    subject: "Loved your recent contribution, {{firstName}}",
    body:
      "Hi {{firstName}},\n\nNoticed the work you and the team at {{company}} have been putting into our OSS project — {{signal}} caught our eye.\n\nA few teams in a similar spot have found it useful to pair that with our managed platform once usage crosses this point. Worth a quick 15-minute call to see if it's a fit for {{company}}?\n\nBest,\nReo",
  },
  {
    id: "ot-renewal",
    playId: "save-the-renewal",
    subject: "Quick check-in ahead of your renewal, {{firstName}}",
    body:
      "Hi {{firstName}},\n\nAs your renewal date approaches, wanted to check in directly. We noticed {{signal}} and want to make sure {{company}} is getting full value.\n\nCan we grab 20 minutes this week to walk through usage and address anything that's changed?\n\nBest,\nReo",
  },
  {
    id: "ot-competitive",
    playId: "competitive-migration",
    subject: "Saw your note on {{company}}'s current setup",
    body:
      "Hi {{firstName}},\n\n{{signal}} — we've helped a few teams in a similar spot migrate over with minimal disruption, usually inside a sprint.\n\nHappy to share the migration guide and a rough timeline for {{company}} if useful?\n\nBest,\nReo",
  },
  {
    id: "ot-champion",
    playId: "champion-reactivation-play",
    subject: "Congrats on the move, {{firstName}}",
    body:
      "Hi {{firstName}},\n\nSaw you made the jump to {{company}} — congrats! {{signal}}\n\nWe worked together back when you were driving adoption at your last team, and I'd love to see if there's a fit at {{company}} too. Worth a quick reconnect?\n\nBest,\nReo",
  },
  {
    id: "ot-signup",
    playId: "signup-sales-handoff",
    subject: "Following up on {{company}}'s sign-up",
    body:
      "Hi {{firstName}},\n\nNoticed {{company}} has been getting hands-on recently — {{signal}}.\n\nHappy to help you get more out of it, or answer questions on rolling it out further. Want to grab 15 minutes this week?\n\nBest,\nReo",
  },
  {
    id: "ot-abm",
    playId: "segment-abm-burst-play",
    subject: "{{company}} + Reo — a few resources",
    body:
      "Hi {{firstName}},\n\n{{signal}} put {{company}} at the top of our list this month. Put together a few resources on what teams like yours are doing with our platform — you may have also seen an ad or two from us this week.\n\nOpen to a quick call to see if it's worth digging in further?\n\nBest,\nReo",
  },
];
