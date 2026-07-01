import type { Ticket } from "./types";

/**
 * In-memory ticket fixture. In production this would be backed by a database
 * (see README "Production Design" for the Amazon DocumentDB approach).
 */
export const TICKETS: Ticket[] = [
  {
    id: "TKT-1001",
    subject: "Unable to reset password",
    requester: "Alice Johnson",
    status: "Open",
    priority: "High",
    createdDate: "2026-06-21T09:14:00.000Z",
    description:
      "The password reset email never arrives. I have tried three different times over the last hour and checked my spam folder. I am completely locked out of my account.",
  },
  {
    id: "TKT-1002",
    subject: "Billing charged twice this month",
    requester: "Marcus Lee",
    status: "In Progress",
    priority: "Urgent",
    createdDate: "2026-06-25T16:42:00.000Z",
    description:
      "My credit card was charged twice for the June subscription. I need one of the charges refunded as soon as possible. Invoice numbers are INV-8842 and INV-8851.",
  },
  {
    id: "TKT-1003",
    subject: "Feature request: dark mode",
    requester: "Priya Nair",
    status: "Open",
    priority: "Low",
    createdDate: "2026-06-12T11:05:00.000Z",
    description:
      "It would be great to have a dark mode option for the dashboard. The bright white background is hard on the eyes during night shifts.",
  },
  {
    id: "TKT-1004",
    subject: "Export to CSV is missing columns",
    requester: "David Smith",
    status: "In Progress",
    priority: "Medium",
    createdDate: "2026-06-18T08:30:00.000Z",
    description:
      "When I export my reports to CSV, the 'Owner' and 'Last Updated' columns are missing. They show up fine in the web UI but not in the downloaded file.",
  },
  {
    id: "TKT-1005",
    subject: "App crashes on file upload",
    requester: "Sofia Garcia",
    status: "Open",
    priority: "Urgent",
    createdDate: "2026-06-28T14:20:00.000Z",
    description:
      "Every time I try to upload a PDF larger than 10MB the application freezes and then crashes. Smaller files seem to work fine.",
  },
  {
    id: "TKT-1006",
    subject: "Typo on the pricing page",
    requester: "Liam O'Brien",
    status: "Resolved",
    priority: "Low",
    createdDate: "2026-06-09T13:55:00.000Z",
    description:
      "The annual plan on the pricing page reads 'Anual'. Minor, but worth fixing since it is a customer-facing page.",
  },
  {
    id: "TKT-1007",
    subject: "SSO login redirect loop",
    requester: "Hannah Wright",
    status: "In Progress",
    priority: "High",
    createdDate: "2026-06-24T10:10:00.000Z",
    description:
      "After enabling SAML SSO, logging in sends me into an endless redirect loop between our identity provider and your app. Other team members see the same issue.",
  },
  {
    id: "TKT-1008",
    subject: "Request for API rate limit increase",
    requester: "Marcus Lee",
    status: "Open",
    priority: "Medium",
    createdDate: "2026-06-26T17:48:00.000Z",
    description:
      "We are hitting the 1000 req/min API limit during our nightly sync. Could we get this raised to 5000 req/min for our production key?",
  },
  {
    id: "TKT-1009",
    subject: "Mobile layout overlaps navigation",
    requester: "Priya Nair",
    status: "Open",
    priority: "Medium",
    createdDate: "2026-06-20T07:25:00.000Z",
    description:
      "On an iPhone 14 in portrait mode, the bottom navigation bar overlaps the last row of the tickets table, making it impossible to tap the final item.",
  },
  {
    id: "TKT-1010",
    subject: "Webhook deliveries are delayed",
    requester: "Noah Kim",
    status: "In Progress",
    priority: "High",
    createdDate: "2026-06-27T19:02:00.000Z",
    description:
      "Webhook events are arriving 10-15 minutes late instead of near real-time. This is breaking our downstream inventory automation.",
  },
  {
    id: "TKT-1011",
    subject: "Account upgrade not reflected",
    requester: "Emma Davis",
    status: "Resolved",
    priority: "Medium",
    createdDate: "2026-06-15T12:40:00.000Z",
    description:
      "I upgraded from the Team plan to Business yesterday but the new seat limits are not showing. Please confirm the upgrade went through.",
  },
  {
    id: "TKT-1012",
    subject: "How do I delete my account?",
    requester: "Oliver Martin",
    status: "Closed",
    priority: "Low",
    createdDate: "2026-06-05T09:00:00.000Z",
    description:
      "I could not find an option to permanently delete my account and all associated data. Could you point me to the right place?",
  },
  {
    id: "TKT-1013",
    subject: "Dashboard charts not loading",
    requester: "Sofia Garcia",
    status: "Open",
    priority: "High",
    createdDate: "2026-06-29T08:05:00.000Z",
    description:
      "The analytics charts on the main dashboard show a perpetual loading spinner. The rest of the page loads fine. Tried Chrome and Firefox.",
  },
  {
    id: "TKT-1014",
    subject: "Two-factor authentication codes rejected",
    requester: "Hannah Wright",
    status: "Open",
    priority: "Urgent",
    createdDate: "2026-06-30T06:30:00.000Z",
    description:
      "My authenticator app codes are being rejected as invalid even though my phone time is synced. I am now locked out and need urgent help.",
  },
  {
    id: "TKT-1015",
    subject: "Invoice PDF shows wrong tax rate",
    requester: "David Smith",
    status: "Closed",
    priority: "Medium",
    createdDate: "2026-06-08T15:18:00.000Z",
    description:
      "The latest invoice applied a 10% tax rate, but our region should be 8.25%. Please correct the invoice and confirm the rate going forward.",
  },
];
