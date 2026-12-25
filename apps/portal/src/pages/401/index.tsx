import { StatusPage } from "@/components/shared/status-page";

const Unauthorized = () => (
  <StatusPage code="401" heading="Access denied" description="You don't have permission to open this page. Ask your administrator if you think this is a mistake." />
);

export default Unauthorized;
