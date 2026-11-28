# Local manual QA checklist

Requires PostgreSQL running and the setup in [README](../README.md). Record actual results before declaring acceptance.

1. Guest: open `/`, search by keyword and area, set price and availability, change sort, open an approved room, change cost inputs. Confirm unpublished room ID returns 404.
2. Landlord: register, log in, create a property and a room with full fee declarations, submit. Confirm only owned properties/rooms appear. Confirm direct `/admin` access is denied.
3. Admin: log in with the bootstrap account, review the pending list, reject with a reason, then verify the landlord sees that reason. Create another room and approve it; confirm public visibility without a false verification badge.
4. Security: guest cannot call landlord/admin APIs; landlord cannot approve or reject; mutations without CSRF fail; invalid search sort/price returns 400. Refresh after login and confirm the session survives; log out and confirm private APIs return 401.
5. Data: restart backend and verify records persist. Check Flyway migration status. Check that no private notes, credentials or unpublished rooms appear in public API responses or frontend bundle.
6. UI: check desktop and 390 px mobile layouts, keyboard navigation, form validation and empty/error/loading states.

Not yet testable as complete workflows: image upload, location map, authenticated reviews, viewing requests and moving service orders.
