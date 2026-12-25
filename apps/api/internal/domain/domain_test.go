package domain

import "testing"

func TestOnlyStaffManageHandoffs(t *testing.T) {
	if !RoleStaff.Can(HandoffsManage) || RoleCustomer.Can(HandoffsManage) || Role("").Can(HandoffsManage) {
		t.Fatal("the wrong roles may manage hand-offs")
	}
}
