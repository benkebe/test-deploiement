export type TicketPriority = "Low" | "Medium" | "High";
export type TicketStatus = "Open" | "Done";

export type Ticket = {
  id: string;
  title: string;
  owner: string;
  category: string;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  details: string;
};

export type TicketDraft = {
  title: string;
  owner: string;
  category: string;
  priority: TicketPriority;
  details: string;
};

export const seedTickets: Ticket[] = [
  {
    id: "ticket-101",
    title: "Approve dashboard copy",
    owner: "Maya",
    category: "Content",
    priority: "Medium",
    status: "Open",
    createdAt: "2026-07-28",
    details: "Review the revised labels before the product review.",
  },
  {
    id: "ticket-102",
    title: "Check mobile filter layout",
    owner: "Noah",
    category: "QA",
    priority: "High",
    status: "Open",
    createdAt: "2026-07-27",
    details: "Confirm controls stay reachable on narrow screens.",
  },
  {
    id: "ticket-103",
    title: "Clean launch checklist",
    owner: "Ava",
    category: "Ops",
    priority: "Low",
    status: "Done",
    createdAt: "2026-07-26",
    details: "Remove completed rows and archive the notes.",
  },
];

const priorityRank: Record<TicketPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

function waitForClientRoundTrip() {
  const delay = 320 + Math.round(Math.random() * 380);
  return new Promise((resolve) => window.setTimeout(resolve, delay));
}

function sortTickets(tickets: Ticket[]) {
  return [...tickets].sort((left, right) => {
    if (left.status !== right.status) {
      return left.status === "Open" ? -1 : 1;
    }

    const priorityDelta =
      priorityRank[left.priority] - priorityRank[right.priority];

    if (priorityDelta !== 0) {
      return priorityDelta;
    }

    return right.createdAt.localeCompare(left.createdAt);
  });
}

export const clientBackend = {
  async createTicket(tickets: Ticket[], draft: TicketDraft) {
    await waitForClientRoundTrip();

    const ticket: Ticket = {
      id: `ticket-${Date.now()}`,
      title: draft.title.trim(),
      owner: draft.owner,
      category: draft.category,
      priority: draft.priority,
      status: "Open",
      createdAt: new Date().toISOString().slice(0, 10),
      details: draft.details.trim() || "No extra details.",
    };

    return sortTickets([ticket, ...tickets]);
  },

  async toggleTicket(tickets: Ticket[], id: string) {
    await waitForClientRoundTrip();

    return sortTickets(
      tickets.map((ticket) =>
        ticket.id === id
          ? {
              ...ticket,
              status: ticket.status === "Open" ? "Done" : "Open",
            }
          : ticket,
      ),
    );
  },

  async removeTicket(tickets: Ticket[], id: string) {
    await waitForClientRoundTrip();
    return sortTickets(tickets.filter((ticket) => ticket.id !== id));
  },

  async resetQueue() {
    await waitForClientRoundTrip();
    return seedTickets.map((ticket) => ({ ...ticket }));
  },
};
