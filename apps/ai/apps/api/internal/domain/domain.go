// Package domain names the roles, statuses and permissions, so they are never typed as loose strings.
package domain

import "slices"

type Role string

const (
	// Admin side: the people who run the platform.
	RoleOwner   Role = "OWNER"
	RoleSupport Role = "SUPPORT"

	// Portal side: the people who use the product.
	RoleAdmin   Role = "ADMIN"
	RoleManager Role = "MANAGER"
	RoleSales   Role = "SALES"
	RoleViewer  Role = "VIEWER"
)

func (r Role) In(roles []Role) bool { return slices.Contains(roles, r) }

const (
	StatusActive    = "ACTIVE"
	StatusInactive  = "INACTIVE"
	StatusSuspended = "SUSPENDED"

	PurposeInvite = "INVITE"
	PurposeReset  = "RESET"
)

// Side is which app a session belongs to. A session never works on the other side.
type Side string

const (
	SideAdmin  Side = "ADMIN"
	SidePortal Side = "PORTAL"
)

// Permission is an action not every role may take. Keep this list the same as the portal's
// `constant/role-permissions.ts`.
type Permission string

const (
	RecordsWrite   Permission = "records.write"
	RecordsExport  Permission = "records.export"
	TeamManage     Permission = "team.manage"
	SettingsManage Permission = "settings.manage"
)

// Admin is not listed because it may do everything. An action missing here is Admin only.
var permissions = map[Role][]Permission{
	RoleManager: {RecordsWrite, RecordsExport},
	RoleSales:   {RecordsWrite},
	RoleViewer:  {},
}

func (r Role) Can(permission Permission) bool {
	return r == RoleAdmin || slices.Contains(permissions[r], permission)
}
