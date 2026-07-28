"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import {
  clientBackend,
  seedTickets,
  type Ticket,
  type TicketDraft,
  type TicketPriority,
  type TicketStatus,
} from "./clientBackend";

const owners = ["Maya", "Noah", "Ava", "Leo"];
const categories = ["Content", "QA", "Ops", "Design"];
const priorities: TicketPriority[] = ["Low", "Medium", "High"];
const statusFilters: Array<TicketStatus | "All"> = ["All", "Open", "Done"];

const emptyDraft: TicketDraft = {
  title: "",
  owner: owners[0],
  category: categories[0],
  priority: "Medium",
  details: "",
};

function priorityClass(priority: TicketPriority) {
  return `priority priority-${priority.toLowerCase()}`;
}

export function ClientApp() {
  const [tickets, setTickets] = useState<Ticket[]>(
    seedTickets.map((ticket) => ({ ...ticket })),
  );
  const [draft, setDraft] = useState<TicketDraft>(emptyDraft);
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "All">("All");
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | "All">(
    "All",
  );
  const [query, setQuery] = useState("");
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [activity, setActivity] = useState<string[]>([
    "Client service ready",
    "Seed queue loaded",
  ]);

  const metrics = useMemo(() => {
    const open = tickets.filter((ticket) => ticket.status === "Open").length;
    const high = tickets.filter((ticket) => ticket.priority === "High").length;
    const done = tickets.filter((ticket) => ticket.status === "Done").length;

    return {
      open,
      high,
      done,
      total: tickets.length,
    };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const matchesStatus =
        statusFilter === "All" || ticket.status === statusFilter;
      const matchesPriority =
        priorityFilter === "All" || ticket.priority === priorityFilter;
      const matchesQuery =
        !normalizedQuery ||
        ticket.title.toLowerCase().includes(normalizedQuery) ||
        ticket.owner.toLowerCase().includes(normalizedQuery) ||
        ticket.category.toLowerCase().includes(normalizedQuery);

      return matchesStatus && matchesPriority && matchesQuery;
    });
  }, [priorityFilter, query, statusFilter, tickets]);

  function remember(message: string) {
    setActivity((items) => [message, ...items].slice(0, 5));
  }

  async function runAction(
    label: string,
    action: () => Promise<Ticket[]>,
    successMessage: string,
  ) {
    setPendingAction(label);

    try {
      const nextTickets = await action();
      setTickets(nextTickets);
      remember(successMessage);
    } finally {
      setPendingAction(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!draft.title.trim() || pendingAction) {
      return;
    }

    const submittedDraft = { ...draft };

    await runAction(
      "add",
      () => clientBackend.createTicket(tickets, submittedDraft),
      `Added "${submittedDraft.title.trim()}"`,
    );

    setDraft({ ...emptyDraft, owner: draft.owner, category: draft.category });
  }

  return (
    <main className="app-shell">
      <section className="workspace" aria-label="Client service queue">
        <aside className="control-panel">
          <div className="brand-strip">
            <span className="brand-mark" aria-hidden="true">
              SQ
            </span>
            <div>
              <p className="eyebrow">Client runtime</p>
              <h1>Service Queue</h1>
            </div>
          </div>

          <form className="request-form" onSubmit={handleSubmit}>
            <label>
              Request
              <input
                value={draft.title}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                placeholder="Write a short task"
              />
            </label>

            <label>
              Notes
              <textarea
                value={draft.details}
                onChange={(event) =>
                  setDraft((current) => ({
                    ...current,
                    details: event.target.value,
                  }))
                }
                placeholder="Add context"
                rows={4}
              />
            </label>

            <div className="field-grid">
              <label>
                Owner
                <select
                  value={draft.owner}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      owner: event.target.value,
                    }))
                  }
                >
                  {owners.map((owner) => (
                    <option key={owner}>{owner}</option>
                  ))}
                </select>
              </label>

              <label>
                Category
                <select
                  value={draft.category}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      category: event.target.value,
                    }))
                  }
                >
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="priority-group" aria-label="Priority">
              {priorities.map((priority) => (
                <button
                  aria-pressed={draft.priority === priority}
                  className="chip-button"
                  key={priority}
                  onClick={() =>
                    setDraft((current) => ({ ...current, priority }))
                  }
                  type="button"
                >
                  {priority}
                </button>
              ))}
            </div>

            <button
              className="primary-action"
              disabled={!draft.title.trim() || Boolean(pendingAction)}
              type="submit"
            >
              <span aria-hidden="true">+</span>
              Add request
            </button>
          </form>

          <div className="service-panel" aria-live="polite">
            <div>
              <p className="eyebrow">Service</p>
              <strong>{pendingAction ? "Working" : "Ready"}</strong>
            </div>
            <span className={pendingAction ? "pulse active" : "pulse"} />
          </div>

          <ol className="activity-list" aria-label="Recent activity">
            {activity.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </aside>

        <section className="queue-panel">
          <header className="queue-header">
            <div>
              <p className="eyebrow">Today</p>
              <h2>Requests</h2>
            </div>
            <button
              className="ghost-button"
              disabled={Boolean(pendingAction)}
              onClick={() =>
                runAction(
                  "reset",
                  clientBackend.resetQueue,
                  "Queue reset to sample state",
                )
              }
              type="button"
            >
              Reset
            </button>
          </header>

          <div className="metrics-grid" aria-label="Queue metrics">
            <div>
              <span>{metrics.open}</span>
              <p>Open</p>
            </div>
            <div>
              <span>{metrics.high}</span>
              <p>High</p>
            </div>
            <div>
              <span>{metrics.done}</span>
              <p>Done</p>
            </div>
            <div>
              <span>{metrics.total}</span>
              <p>Total</p>
            </div>
          </div>

          <div className="filter-bar">
            <div className="segmented-control" aria-label="Status filter">
              {statusFilters.map((status) => (
                <button
                  aria-pressed={statusFilter === status}
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  type="button"
                >
                  {status}
                </button>
              ))}
            </div>

            <select
              aria-label="Priority filter"
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(event.target.value as TicketPriority | "All")
              }
            >
              <option>All</option>
              {priorities.map((priority) => (
                <option key={priority}>{priority}</option>
              ))}
            </select>

            <input
              aria-label="Search queue"
              className="search-input"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search"
              value={query}
            />
          </div>

          <div className="ticket-list">
            {filteredTickets.length ? (
              filteredTickets.map((ticket) => (
                <article className="ticket-row" key={ticket.id}>
                  <div className="ticket-main">
                    <div className="ticket-title-row">
                      <h3>{ticket.title}</h3>
                      <span className={priorityClass(ticket.priority)}>
                        {ticket.priority}
                      </span>
                    </div>
                    <p>{ticket.details}</p>
                    <div className="ticket-meta">
                      <span>{ticket.owner}</span>
                      <span>{ticket.category}</span>
                      <span>{ticket.createdAt}</span>
                    </div>
                  </div>

                  <div className="ticket-actions">
                    <button
                      aria-label={
                        ticket.status === "Open"
                          ? `Mark ${ticket.title} done`
                          : `Reopen ${ticket.title}`
                      }
                      className="icon-button"
                      disabled={Boolean(pendingAction)}
                      onClick={() =>
                        runAction(
                          "toggle",
                          () => clientBackend.toggleTicket(tickets, ticket.id),
                          ticket.status === "Open"
                            ? `Completed "${ticket.title}"`
                            : `Reopened "${ticket.title}"`,
                        )
                      }
                      title={ticket.status === "Open" ? "Mark done" : "Reopen"}
                      type="button"
                    >
                      {ticket.status === "Open" ? "OK" : "re"}
                    </button>

                    <button
                      aria-label={`Remove ${ticket.title}`}
                      className="icon-button danger"
                      disabled={Boolean(pendingAction)}
                      onClick={() =>
                        runAction(
                          "remove",
                          () => clientBackend.removeTicket(tickets, ticket.id),
                          `Removed "${ticket.title}"`,
                        )
                      }
                      title="Remove"
                      type="button"
                    >
                      x
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state">No matching requests</div>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
