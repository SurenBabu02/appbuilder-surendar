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

### Product listing (GraphQL)

Restart `aio app dev` and open the website. New visitors see the login page,
with a link to sign up. Signup redirects to login; successful login shows a
confirmation and opens the PLP (`#/products`). There is no sidebar.
The PLP checks the stored token through `validate-token` before loading.
Missing or rejected tokens redirect to login; validation service failures show
an error with Retry instead of clearing the session. Returning users with a
valid stored token go straight to the PLP. **Log out** in the website header
clears the stored session and returns to login.

The PLP calls the existing `get-products` action with a GraphQL query and renders
product images, names, descriptions, categories, prices (INR), and stock.
Search, category filtering, sorting, and 12-item pagination run in the browser
over the complete returned list. Loading, empty, retry, and missing-image states
are included. The route guard controls the website only; the products action
itself remains public and does not enforce token authorization.

For developer testing, use **App Actions** fixed at the bottom-right of every
screen to open `#/actions`, including before login. This developer testing
screen is outside the login guard; the PLP remains protected. On the actions
screen, the same bottom-right link changes to **Back to website** to return
to the website.
In **Your App Actions**, select `get-products`, use `{}` for headers,
and supply these params:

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
website login guard; the action itself remains public.

Restart `aio app dev` to register the new action. In **App Actions**, select
`get-product-details`, leave headers as `{}`, and use:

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
respective inputs, then invoke `Appbuilder React/bulk-products`. Successful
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
