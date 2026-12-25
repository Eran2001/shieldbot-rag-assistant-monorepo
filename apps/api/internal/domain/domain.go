// Package domain names the roles, statuses and permissions, so they are never typed as loose strings.
package domain

import "slices"

type Role string

const (
	RoleCustomer Role = "CUSTOMER"
	RoleStaff    Role = "STAFF"
)

func (r Role) In(roles []Role) bool { return slices.Contains(roles, r) }

const (
	StatusActive    = "ACTIVE"
	StatusInactive  = "INACTIVE"
	StatusSuspended = "SUSPENDED"

	PurposeReset = "RESET"
)

// Side is which app a session belongs to. There is one app for now: the portal.
type Side string

const SidePortal Side = "PORTAL"

// Permission is an action not every role may take. Keep this list the same as the portal's
// `constant/role-permissions.ts`.
type Permission string

const HandoffsManage Permission = "handoffs.manage"

var permissions = map[Role][]Permission{
	RoleCustomer: {},
	RoleStaff:    {HandoffsManage},
}

func (r Role) Can(permission Permission) bool {
	return slices.Contains(permissions[r], permission)
}
