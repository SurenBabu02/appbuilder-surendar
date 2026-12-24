# SurendarABCapstone

Welcome to my Adobe I/O Application!

## Setup

- Populate the `.env` file in the project root and fill it as shown [below](#env)

### Shared database configuration

`actions/config/database.js` contains the shared `connectDatabase(params)`
helper. It obtains the Adobe IMS token, initializes the Database SDK for the
`amer` region, and opens a client. Signup, login, bulk upload, product listing,
and product details all use this helper rather than duplicating connection
setup.

Each action retains its collection queries and closes the client in a `finally`
block. Connection errors propagate to the action's existing error handler.
Credentials still come from the `include-ims-credentials` action annotation;
no credentials belong in the config module.

## Local Dev

- `aio app run` to start your local Dev server
- App will run on `localhost:9080` by default

By default the UI will be served locally but actions will be deployed and served from Adobe I/O Runtime. To run your actions locally use the `aio app dev` option.

For more information on the difference between `aio app run` and `aio app dev`, see [here](https://developer.adobe.com/app-builder/docs/guides/development/#aio-app-dev-vs-aio-app-run)

## Test & Coverage

### Login and signup screens

Both pages share `FormLayout` and `FormField` from
`web-src/src/components/auth/FormLayout.js`, styled by `FormLayout.css`.

Login and signup fill the viewport edge-to-edge with no outer background,
card border, rounded corners, or reserved footer space. They use a responsive
two-panel layout with the supplied shopping image (`web-src/src/assets/auth-store.png`)
on both login and signup. Both promotional panels use a blue background to match
the image, which scales without cropping or distortion. A soft edge mask blends
the image into the panel background without a rectangular border, while keeping
the central artwork and its colors unchanged. On narrow screens the panels
stack and scroll when needed so all fields
remain accessible. Other website pages keep their existing layout.
Password fields have accessible show/hide buttons. Signup includes a required
confirm-password field; a mismatch displays an error without calling the signup
action. The existing minimum of eight characters is retained for new passwords;
login still accepts existing passwords. Submission disables the form while
pending and preserves the existing success messages and delayed redirects.
The terms/privacy checkbox is intentionally omitted.

The stronger uppercase/lowercase/number/special-character rules remain pending
because the planned shared validation file is restricted by the organization's
content-exclusion policy. No backend password rules were changed in this UI update.

### Product listing (GraphQL)

Restart `aio app dev` and open the website. New visitors see the login page,
with a link to sign up. Signup redirects to login; successful login shows a
confirmation and opens the PLP (`#/products`). There is no sidebar.
The route guard checks for a stored token without making a validation API call.
The existing product request sends `Authorization: Bearer <JWT>`. Both product
actions verify the token locally before GraphQL execution or database access.
Missing or rejected tokens return HTTP 401; the UI clears the rejected session
and redirects to login. Network/server failures show an error with Retry without
clearing the session. Returning users with a stored token go straight to the PLP,
where the product API validates it. **Log out** in the website header
clears the stored session and returns to login.

`actions/authentication.js` shares the existing `actions/jwt.js` verifier used
with login-issued tokens; it does not call `validate-token` over HTTP. Login
and both product actions must use the same signing configuration: the same
`JWT_SECRET` if explicitly configured, otherwise the existing IMS-client-secret
fallback. Missing verification configuration is logged and returns 500, not 401.
The separate `validate-token` action remains available for explicit checks,
but website navigation no longer invokes it. Client-side token presence is
only a navigation convenience, not proof of authentication. About and an empty
cart make no product-data request; every protected server-data request must
validate its own token. Cross-tab logout redirects other open store tabs too.
Logout still does not revoke a copied, unexpired token.

Restart `aio app dev` for local action changes, or redeploy both product
actions together with the frontend for hosted use.

The logged-in header includes the AppBuilder Store name, Products/Categories
navigation, product search, the signed-in user's name, and Log out. Products opens
the PLP; Categories opens a dropdown anchored to the header button, with All
categories and every category present in the product collection. The categories
are loaded through the existing GraphQL products action, with loading and retry
states. Selecting a category opens the filtered PLP with `category` in the URL;
the PLP also has a category selector. Both controls share the URL category filter,
so selections stay synchronized and All categories clears the filter.
Submitting header search
opens the PLP with the search term in the URL, including from the PDP. The
header adapts to smaller screens. Its cart icon shows total saved quantity and
updates immediately after additions from either PLP or PDP, including repeated
additions. The count persists across refreshes, is scoped to the signed-in user,
and responds to cart changes in another browser tab. Storage errors are shown
instead of a misleading zero count. Clicking the header cart icon opens
`#/cart`. The wishlist page is not implemented.

Logged-in PLP, PDP, Cart, and About pages share a responsive navy store footer with
the store name, Shop, Help, About, Follow Us icons, and the current copyright
year. Products and Categories open the existing PLP (including its category
selector); About Us opens the existing About page. Deals, FAQ, Returns, Contact
Us, Terms of Use, Privacy Policy, and social icons are plain, non-clickable
text/icons until those destinations are available.
The footer stays at the bottom of short pages and follows longer content
without covering it. Login, signup, and App Actions do not show the store footer;
the fixed App Actions navigation remains available.

The PLP calls the existing `get-products` action with a GraphQL query and renders
compact product cards with images, names, categories, prices (INR), a wishlist
heart, and Add to Cart. Full descriptions and stock details remain on the PDP.
PLP cart buttons add one unit; out-of-stock buttons are disabled. Successful
cart additions open `#/cart`; wishlist buttons stay on the PLP, and the
image/name links open the PDP.
Cards use rounded white surfaces, contained product images, a top-right
wishlist heart, and a blue cart button. After a successful addition the clicked
button changes to **Added to Cart**, becomes disabled for that rendered card,
and the header quantity updates immediately before navigation to the cart.
Failed additions show an error, keep the count unchanged, and restore
**Add to Cart** rather than showing success.
Search, category filtering, sorting, and 12-item pagination run in the browser
over the complete returned list. Loading, empty, retry, and missing-image states
are included. The product actions now require a valid application JWT even
when called directly, including the listing's non-GraphQL request format.
The `require-adobe-auth: false` annotation is retained because these actions use
the application's login JWT, not Adobe user authentication.

For developer testing, use **App Actions** fixed at the bottom-right of every
screen to open `#/actions`, including before login. This developer testing
screen is outside the login guard; the PLP remains protected. On the actions
screen, the same bottom-right link changes to **Back to website** to return
to the website.
In **Your App Actions**, select `get-products`, set headers to
`{ "Authorization": "Bearer <token returned by login>" }`, and supply these params:

```json
{
  "query": "query { products { products { id name category price description image stock } total } }"
}
```

The response is `{ "data": { "products": { "products": [...], "total": 3 } } }`.
GraphQL validates requested fields and supports optional `search`, `category`,
`sort`, `page`, and `limit` arguments on `products`. Without a limit it returns
all matches. Requests without `query` retain the existing non-GraphQL response.
Database errors are logged server-side and returned as generic GraphQL errors.

### Product details (GraphQL)

Click any product card on the PLP to open its PDP at `#/products/<id>`.
The PDP calls the separate `get-product-details` action using the ID from the
URL, so it also works on refresh or when opening a product URL directly after
logging in. It displays the image, name, category, price (INR), description,
stock, and product ID, with a **Back to products** link. Loading, image fallback,
not-found, and error/retry states are included. Like the PLP, the PDP has a
lightweight website navigation guard and backend JWT verification.

The PDP details panel includes a stock indicator, quantity stepper, **Add to
Cart**, and **Add to Wishlist**. Quantity is bounded by whole units available
in stock; repeated cart additions cannot exceed stock. Wishlist additions are
deduplicated. Confirmation and storage/stock errors appear inline.
The compact details panel shows category, name, price, a green in-stock
indicator, Description, product ID, quantity stepper, and blue **Add to Cart**
beside the outlined wishlist button. Successful cart additions also change
the PDP button to **Added to Cart**, disable it, and open the cart page.
Failed additions remain on the PDP with an error. The wishlist button stays
on the PDP. Opening another product resets the button text to **Add to Cart**
for the new selection.
This confirmation state lasts while the card/details component is mounted;
existing cart items remain saved across navigation and refresh.
Items persist in browser local storage, scoped to the signed-in user:
`cart:<userId>` and `wishlist:<userId>`. Each entry contains `productId` and
`quantity` (wishlist entries use 1). These are browser-only saved items, not
server-side reservations or checkout; stock is not changed. The wishlist page
and checkout are not implemented.

Restart `aio app dev` to register the new action. In **App Actions**, select
`get-product-details`, set headers to
`{ "Authorization": "Bearer <token returned by login>" }`, and use:

```json
{
  "query": "query ProductDetails($id: ID!) { product(id: $id) { id name category price description image stock } }",
  "variables": { "id": "p1001" }
}
```

Success returns `{ "data": { "product": { ... } } }`. An unknown ID returns
`{ "data": { "product": null } }`. Missing/invalid GraphQL arguments return
HTTP 400 with `errors`. Resolver failures return HTTP 200 with GraphQL `errors`;
database details are logged only on the server. Both product actions share the
same GraphQL product fields and request handling.

### Shopping cart

Successful PLP/PDP cart additions and the header cart icon open `#/cart`.
While product data is being fetched, the PLP, PDP, and cart show skeleton
placeholders shaped like the final content (product cards, the product layout,
cart rows), so the page does not jump when data arrives. The skeletons are
replaced on success or failure; existing empty, error, and Retry states remain
available.
This route uses the token-presence website guard, header, and footer. Its
product listing request includes the JWT and is authenticated by the backend;
quantity changes and removals are local and need no validation API call. It reads all
entries from the signed-in user's `cart:<userId>` browser storage and requests
only those products through `get-products` using the GraphQL `ids` argument
(`products(ids: ["id1","id2"])`, up to 100 IDs) for names, categories, images,
and current prices. Each row displays unit price, quantity, line total (INR),
quantity controls, and an accessible remove button.

Quantity changes and removals persist immediately and update the header count
through the shared cart event; changes in another tab are also reflected.
Quantities are whole units from one to available stock. If stock drops below
the saved quantity, decrement adjusts it to an available quantity; out-of-stock
items can be removed. Products no longer in the catalogue remain removable,
with an explicit unavailable-product message instead of invented prices.

An empty cart shows a Continue shopping link. Loading and database/storage
failures have explicit states and Retry. Refresh/direct navigation retains
the cart, and each account has separate saved items. No checkout, payment,
server-side reservations, or inventory updates are added.

Cart and wishlist browser storage helpers live in
`web-src/src/cartStorage.js`.

Run `npx jest authenticated-products.test.js product-requests.test.js --runInBand`
for backend product authentication and frontend Authorization/401 behavior.

Signup checks for an existing email with `find().limit(1).toArray()` because the
database service can return a "Document not found" error for an unmatched
`findOne`. An empty result allows registration; lookup failures still return 500.

### Bulk product upload

The `bulk-products` action validates every item with `actions/models/product.js`
before writing. It accepts 1-100 products in `params.products`; if any item is
invalid or IDs repeat within the request, the whole request is rejected. Valid
products are upserted by `id` in the `products` collection.

Like signup, the action does not require Adobe authentication or any secret
header (simple version for local testing; add a JWT admin check before
deploying). Test using the App Actions page with:

```json
{
  "headers": {},
  "params": {
    "products": [
      {
        "id": "p001",
        "name": "Wireless Headphones",
        "category": "Electronics",
        "price": 2999,
        "description": "Bluetooth wireless headphones",
        "stock": 20
      }
    ]
  }
}
```

In the App Actions page, put the header JSON and params JSON into their
respective inputs, then invoke `appbuilder-react/bulk-products`. Successful
uploads upsert by `id`; invalid batches return 400 and unauthorized uploads
return 403. The shared secret is an interim admin gate until login/JWT role
authorization is implemented.

- Run `aio app test` to run unit tests for ui and actions
- Run `aio app test --e2e` to run e2e tests

## Deploy & Cleanup

- `aio app deploy` to build and deploy all actions on Runtime and static files to CDN
- `aio app undeploy` to undeploy the app

## Config

### `.env`

You can generate this file using the command `aio app use`. 

```bash
# This file must **not** be committed to source control

## please provide your Adobe I/O Runtime credentials
# AIO_RUNTIME_AUTH=
# AIO_RUNTIME_NAMESPACE=
```

### `app.config.yaml`

- Main configuration file that defines an application's implementation. 
- More information on this file, application configuration, and extension configuration 
  can be found [here](https://developer.adobe.com/app-builder/docs/guides/configuration/#appconfigyaml)

#### Action Dependencies

- You have two options to resolve your actions' dependencies:

  1. **Packaged action file**: Add your action's dependencies to the root
   `package.json` and install them using `npm install`. Then set the `function`
   field in `app.config.yaml` to point to the **entry file** of your action
   folder. We will use `webpack` to package your code and dependencies into a
   single minified js file. The action will then be deployed as a single file.
   Use this method if you want to reduce the size of your actions.

  2. **Zipped action folder**: In the folder containing the action code add a
     `package.json` with the action's dependencies. Then set the `function`
     field in `app.config.yaml` to point to the **folder** of that action. We will
     install the required dependencies within that directory and zip the folder
     before deploying it as a zipped action. Use this method if you want to keep
     your action's dependencies separated.

## Debugging in VS Code

While running your local server (`aio app dev`), both UI and actions can be debugged. To do so follow the instructions [here](https://developer.adobe.com/app-builder/docs/guides/development/#debugging)

## Typescript support for UI

To use typescript use `.tsx` extension for react components and add a `tsconfig.json` 
and make sure you have the below config added
```
 {
  "compilerOptions": {
      "jsx": "react"
    }
  } 
```
