import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { label, sortEvents, readEvents, localNow } from "./model.mjs";
export function Upcoming() {
  const next = sortEvents(readEvents() || []).find((e) => e.when >= localNow());
  return (
    <Link className="amj-next" to={next ? "/evenements?id=" + next.id : "/evenements"}>
      <CalendarDays />
      <div>
        <small>
          {next
            ? label(next.when) + " · " + next.city
            : "ASSOCIATION AMBITION JEUNES"}
        </small>
        <b>{next ? next.title : "Agenda des événements"}</b>
      </div>
      <span>
        Voir l’agenda <ArrowUpRight size={17} />
      </span>
    </Link>
  );
}
