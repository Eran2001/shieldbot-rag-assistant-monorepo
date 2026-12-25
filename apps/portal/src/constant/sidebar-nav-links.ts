import { type LucideIcon } from "lucide-react";

import * as Icon from "@/components/icons";
import type { Permission } from "@/types/permission-types";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Leave out for links every role may open. */
  permission?: Permission;
  /** Pages under this one. The item then opens and closes them. */
  children?: { href: string; label: string }[];
}

export interface NavSection {
  /** The first group has no heading. */
  label: string;
  items: NavItem[];
}

export const SECTIONS: NavSection[] = [
  {
    label: "",
    items: [{ href: "/chat", label: "Chat", icon: Icon.MessageSquare }],
  },
  {
    label: "Staff",
    items: [{ href: "/handoffs", label: "Hand-offs", icon: Icon.Inbox, permission: "handoffs.manage" }],
  },
];
