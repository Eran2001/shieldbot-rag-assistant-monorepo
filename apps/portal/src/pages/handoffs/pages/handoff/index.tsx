import { useState } from "react";
import { useParams } from "@tanstack/react-router";
import { Button } from "@cloudflare/kumo";

import * as Icon from "@/components/icons";
import { MessageThread } from "@/components/shared/message-thread";
import { PageHeader, PageShell } from "@/components/shared/page-shell";
import { ResolveDialog } from "@/components/shared/resolve-dialog";
import { LoadError } from "@/components/shared/state-panel";
import { StatusBadge } from "@/components/shared/status-badge";

import { useHandoff } from "@/hooks/use-handoff";

const HandoffPage = () => {
  const { handoffId = "" } = useParams({ strict: false });
  const { handoff, messages, isFailed, retry } = useHandoff(handoffId);
  const [isResolving, setResolving] = useState(false);
  const name = handoff?.customer ?? "Request";

  return (
    <PageShell loadingKey="handoff" crumbs={[{ label: "Hand-offs", to: "/handoffs" }, { label: name }]}>
      <PageHeader title={name} description={handoff?.email ?? ""} backTo="/handoffs">
        {handoff && <StatusBadge status={handoff.status} />}
        {handoff?.status === "OPEN" && <Button variant="primary" icon={<Icon.CheckIcon size={16} />} onClick={() => setResolving(true)}>Resolve</Button>}
      </PageHeader>
      {isFailed && <LoadError title="This request could not be opened" onRetry={retry} />}
      {handoff?.note && (
        <section className="panel py-4 px-5">
          <h2 className="t-section">What was done</h2>
          <p className="t-sub m-0 whitespace-pre-wrap">{handoff.note}</p>
        </section>
      )}
      <MessageThread messages={messages} />
      {isResolving && <ResolveDialog handoffId={handoffId} onClose={() => setResolving(false)} />}
    </PageShell>
  );
};

export default HandoffPage;
