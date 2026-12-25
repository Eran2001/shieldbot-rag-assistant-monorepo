import * as Icon from "@/components/icons";
import { ClickRow } from "@/components/shared/click-row";
import { Facts } from "@/components/shared/facts";
import { OpenName } from "@/components/shared/open-name";
import { Person } from "@/components/shared/person";
import { RecordCard } from "@/components/shared/record-card";
import { RowMenu, type RowAction } from "@/components/shared/row-menu";
import { StatusBadge } from "@/components/shared/status-badge";

import type { Handoff } from "@/types/handoff-types";
import { formatDate } from "@/utils/format-date";

interface HandoffsRowsProps {
  handoffs: Handoff[];
  onOpen: (handoff: Handoff) => void;
  actionsOf: (handoff: Handoff) => RowAction[];
}

export const HandoffsTable = ({ handoffs, onOpen, actionsOf }: HandoffsRowsProps) => (
  <table className="data-table data-table-tight">
    <thead>
      <tr>
        <th>Customer</th>
        <th>Question</th>
        <th>Date</th>
        <th>Status</th>
        <th className="cell-end"><span className="sr-only">Actions</span></th>
      </tr>
    </thead>
    <tbody className="stagger-rows">
      {handoffs.map((handoff) => (
        <ClickRow key={handoff.id} onOpen={() => onOpen(handoff)}>
          <td data-label="Customer"><OpenName onOpen={() => onOpen(handoff)}><Person name={handoff.customer} meta={handoff.email} /></OpenName></td>
          <td data-label="Question">{handoff.question}</td>
          <td data-label="Date">{formatDate(handoff.createdAt)}</td>
          <td data-label="Status"><StatusBadge status={handoff.status} /></td>
          <td className="cell-end"><RowMenu name={handoff.customer} actions={actionsOf(handoff)} /></td>
        </ClickRow>
      ))}
    </tbody>
  </table>
);

export const HandoffsCards = ({ handoffs, onOpen, actionsOf }: HandoffsRowsProps) =>
  handoffs.map((handoff) => (
    <RecordCard key={handoff.id} name={handoff.customer} meta={handoff.email} badge={<StatusBadge status={handoff.status} />} onOpen={() => onOpen(handoff)} actions={actionsOf(handoff)}>
      <Facts facts={[{ label: "Date", value: formatDate(handoff.createdAt) }, { label: "Question", value: handoff.question }]} />
    </RecordCard>
  ));

export const handoffActions = (handoff: Handoff, handlers: { onOpen: (handoff: Handoff) => void; onResolve: (handoff: Handoff) => void }): RowAction[] => [
  { label: "Open", icon: Icon.Eye, onSelect: () => handlers.onOpen(handoff) },
  { label: "Resolve", icon: Icon.CheckIcon, disabled: handoff.status !== "OPEN", onSelect: () => handlers.onResolve(handoff) },
];
