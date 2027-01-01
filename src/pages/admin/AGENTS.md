# Admin area
- Keep admin access in `public.user_roles` with two levels, `admin` for the whole admin area and `tour_editor` for buyer tours only; guard tour pages on `canManageTours` and every other admin page on `isAdmin`, and change team membership only through the `manage-team-access` function so the service role never reaches the browser.
