import { useNavigate } from "@tanstack/react-router";

import { ErrorPage } from "@/components/shared/error-page";

interface StatusPageProps {
  code: string;
  heading: string;
  description: string;
}

/** An error page whose way out is back to the dashboard. */
export const StatusPage = (props: StatusPageProps) => {
  const navigate = useNavigate();

  return <ErrorPage {...props} actionLabel="Go home" onAction={() => navigate({ to: "/chat" })} />;
};
