import { useEffect, useState } from "react";
import { Button } from "@cloudflare/kumo";

import { SupportDialog } from "@/components/shared/support-dialog";
import { Notification } from "@/components/ui/custom-toast";

import { COPYRIGHT_LINE } from "@/constant/app-data";
import { SUPPORT_CONTACT } from "@/constant/support-contact";

interface ErrorPageProps {
  /** The error number, when there is one. */
  code?: string;
  heading: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}

export const ErrorPage = ({ code, heading, description, actionLabel, onAction }: ErrorPageProps) => {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = code ? `${code} | ${heading}` : heading;
    return () => {
      document.title = previousTitle;
    };
  }, [code, heading]);

  const [askingSupport, setAskingSupport] = useState(false);
  const handleSupport = () => {
    if (SUPPORT_CONTACT.email || SUPPORT_CONTACT.phone) setAskingSupport(true);
    else Notification.info("Support contact is not set up yet.");
  };

  // grid-rows-[1fr_auto]: the message sits in the middle, the copyright line at the bottom.
  return (
    <main className="full-message grid grid-rows-[1fr_auto] place-items-center p-6 box-border">
      <div className="max-w-130">
        {code && <div className="full-message-code">{code}</div>}
        <h1 className="t-page">{heading}</h1>
        <p className="t-sub mt-1 mb-5">{description}</p>
        <div className="flex flex-wrap items-center gap-2 justify-center">
          <Button variant="primary" onClick={onAction}>{actionLabel}</Button>
          <Button variant="secondary" onClick={handleSupport}>Contact support</Button>
        </div>
      </div>
      <p className="t-small">{COPYRIGHT_LINE}</p>
      {askingSupport && <SupportDialog onClose={() => setAskingSupport(false)} />}
    </main>
  );
};
