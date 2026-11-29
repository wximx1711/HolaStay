# Local manual QA checklist

Requires PostgreSQL running and the setup in [README](../README.md). Record actual results before declaring acceptance.

## Tin vi phạm

1. Mở một phòng đã duyệt, mở “Báo cáo tin đăng có vấn đề”. Nhập email, chọn lý do và mô tả ít nhất 20 ký tự; gửi và xác nhận thông báo thành công chỉ xuất hiện sau HTTP 201.
2. Gửi lại cùng email và phòng trong vòng bảy ngày: phải nhận lỗi 409, không tạo thêm báo cáo. Báo cáo cho phòng chưa công khai phải nhận 404.
3. Đăng nhập Admin, mở “Báo cáo tin”, kiểm tra email người báo cáo chỉ xuất hiện ở Dashboard Admin. Chọn “Không vi phạm” hoặc “Ẩn tin”; hành động ẩn phải có lý do và hộp xác nhận.
4. Sau khi ẩn, phòng biến mất khỏi tìm kiếm, chi tiết, ảnh và báo giá công khai; Landlord thấy lý do, chỉnh sửa và gửi duyệt lại. Không tự khôi phục nhãn xác minh.

1. Guest: open `/`, search by keyword and area, set price and availability, change sort, open an approved room, change cost inputs. Confirm unpublished room ID returns 404.
2. Landlord: register, log in, create a property and a room with full fee declarations, submit. Confirm only owned properties/rooms appear. Confirm direct `/admin` access is denied.
3. Admin: log in with the bootstrap account, review the pending list, reject with a reason, then verify the landlord sees that reason. Create another room and approve it; confirm public visibility without a false verification badge.
4. Security: guest cannot call landlord/admin APIs; landlord cannot approve or reject; mutations without CSRF fail; invalid search sort/price returns 400. Refresh after login and confirm the session survives; log out and confirm private APIs return 401.
5. Data: restart backend and verify records persist. Check Flyway migration status. Check that no private notes, credentials or unpublished rooms appear in public API responses or frontend bundle.
6. UI: check desktop and 390 px mobile layouts, keyboard navigation, form validation and empty/error/loading states.

Additional local checks: upload a room image before submission; request a verification and reject it without physical evidence; submit a viewing appointment; moderate a review; place a moving order and check its status. Log in as Admin, suspend a test Landlord, confirm its old session returns 401 and its approved rooms disappear from search, direct detail, quote and public media; reactivate and confirm visibility returns. Change a disposable Landlord password, confirm the old session returns 401 and the new password works. Remove disposable test data afterward.

Current browser coverage: public discovery filtering, map, comparison and room detail; responsive smoke at five widths; Admin login and cancelable approve/account-lock dialogs; Gemini AI recommendation widget at 390 px. Full image/gallery, review, viewing, moving, account editing, OTP and password-reset journeys remain to be completed. Google Login, listing reports and Admin statistics are not implemented. Use `cd frontend; npm run test:e2e` for the repeatable public smoke. Do not treat this as full E2E acceptance.
Admin account search/status filter is now implemented and was checked with a real local Admin session. Open a pending listing's "Xem mô tả và chi phí" section before moderation; confirm missing fees show "Chưa khai báo" and backend still rejects invalid approvals. Report management and Admin statistics remain unimplemented.
