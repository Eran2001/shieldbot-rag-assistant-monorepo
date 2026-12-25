import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";

import * as Icon from "@/components/icons";
import { FilterTabs } from "@/components/shared/filter-tabs";
import { ListViews } from "@/components/shared/list-views";
import { PageHeader, PageShell } from "@/components/shared/page-shell";
import { ResolveDialog } from "@/components/shared/resolve-dialog";
import { SearchBox } from "@/components/shared/search-box";
import { LoadError, StatePanel } from "@/components/shared/state-panel";
import { ViewToggle } from "@/components/shared/view-toggle";

import { HANDOFF_TABS } from "@/constant/handoff-data";
import { useHandoffsList } from "@/hooks/use-handoffs-list";
import { useListView } from "@/hooks/use-list-view";
import type { Handoff, HandoffTab } from "@/types/handoff-types";

import { HandoffsCards, HandoffsTable, handoffActions } from "./components/handoffs-list";

const HandoffsPage = () => {
  const [tab, setTab] = useState<HandoffTab>("OPEN");
  const [search, setSearch] = useState("");
  const [resolving, setResolving] = useState<Handoff | null>(null);
  const list = useListView("handoffs");
  const handoffs = useHandoffsList(tab, search);
  const navigate = useNavigate();

  const handleOpen = (handoff: Handoff) => void navigate({ to: "/handoffs/$handoffId", params: { handoffId: handoff.id } });
  const actionsOf = (handoff: Handoff) => handoffActions(handoff, { onOpen: handleOpen, onResolve: setResolving });

  return (
    <PageShell loadingKey="handoffs" crumbs={[{ label: "Hand-offs" }]}>
      <PageHeader title="Hand-offs" description="Chats that need a person." />
      <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <SearchBox label="Search hand-offs" placeholder="Search by customer or question…" value={search} onChange={setSearch} />
          <div className="toolbar-end flex flex-wrap items-center justify-end gap-3 ml-auto">
            <FilterTabs label="Status" options={HANDOFF_TABS} value={tab} onChange={setTab} />
            <ViewToggle list={list} />
          </div>
        </div>
        {handoffs.isFailed && <LoadError title="Hand-offs could not be loaded" onRetry={handoffs.retry} />}
        {handoffs.isEmpty && <StatePanel title="Nothing here" description="No chat matches this view." icon={<Icon.Inbox size={20} />} />}
        {!handoffs.isFailed && !handoffs.isEmpty && (
          <ListViews
            view={list.view}
            pages={handoffs.pages}
            table={<HandoffsTable handoffs={handoffs.rows} onOpen={handleOpen} actionsOf={actionsOf} />}
            cards={<HandoffsCards handoffs={handoffs.rows} onOpen={handleOpen} actionsOf={actionsOf} />}
          />
        )}
      </div>
      {resolving && <ResolveDialog handoffId={resolving.id} onClose={() => setResolving(null)} />}
    </PageShell>
  );
};

export default HandoffsPage;
