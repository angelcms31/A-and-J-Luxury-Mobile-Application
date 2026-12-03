import { gql } from '@apollo/client';

/**
 * Storefront API documents. `@inContext(country: PH)` returns PHP prices for the Philippines.
 *
 * Resale details are read from product metafields in namespace "custom".
 * TODO(client): confirm the metafield keys A&J uses on aandjluxury.com and update METAFIELD_KEYS.
 */
export const METAFIELD_KEYS = [
  'condition',
  'inclusions',
  'flaws',
  'color',
  'material',
  'size',
] as const;

const MONEY = gql`
  fragment MoneyFields on MoneyV2 {
    amount
    currencyCode
  }
`;

const IMAGE = gql`
  fragment ImageFields on Image {
    url
    altText
    width
    height
  }
`;

export const PRODUCT_FIELDS = gql`
  fragment ProductFields on Product {
    id
    handle
    title
    vendor
    productType
    description
    availableForSale
    tags
    priceRange {
      minVariantPrice {
        ...MoneyFields
      }
    }
    featuredImage {
      ...ImageFields
    }
    images(first: 10) {
      nodes {
        ...ImageFields
      }
    }
    variants(first: 10) {
      nodes {
        id
        title
        availableForSale
        price {
          ...MoneyFields
        }
      }
    }
    metafields(
      identifiers: [
        { namespace: "custom", key: "condition" }
        { namespace: "custom", key: "inclusions" }
        { namespace: "custom", key: "flaws" }
        { namespace: "custom", key: "color" }
        { namespace: "custom", key: "material" }
        { namespace: "custom", key: "size" }
      ]
    ) {
      key
      value
    }
  }
  ${MONEY}
  ${IMAGE}
`;

const PAGE_INFO = gql`
  fragment PageInfoFields on PageInfo {
    hasNextPage
    endCursor
  }
`;

export const LIST_PRODUCTS = gql`
  query ListProducts($first: Int!, $after: String, $sortKey: ProductSortKeys, $reverse: Boolean)
  @inContext(country: PH) {
    products(first: $first, after: $after, sortKey: $sortKey, reverse: $reverse) {
      nodes {
        ...ProductFields
      }
      pageInfo {
        ...PageInfoFields
      }
    }
  }
  ${PRODUCT_FIELDS}
  ${PAGE_INFO}
`;

export const COLLECTION_PRODUCTS = gql`
  query CollectionProducts(
    $handle: String!
    $first: Int!
    $after: String
    $sortKey: ProductCollectionSortKeys
    $reverse: Boolean
  ) @inContext(country: PH) {
    collection(handle: $handle) {
      products(first: $first, after: $after, sortKey: $sortKey, reverse: $reverse) {
        nodes {
          ...ProductFields
        }
        pageInfo {
          ...PageInfoFields
        }
      }
    }
  }
  ${PRODUCT_FIELDS}
  ${PAGE_INFO}
`;

export const GET_PRODUCT = gql`
  query GetProduct($handle: String!) @inContext(country: PH) {
    product(handle: $handle) {
      ...ProductFields
    }
  }
  ${PRODUCT_FIELDS}
`;

export const SEARCH_PRODUCTS = gql`
  query SearchProducts($query: String!, $first: Int!, $after: String) @inContext(country: PH) {
    search(query: $query, first: $first, after: $after, types: [PRODUCT]) {
      nodes {
        ... on Product {
          ...ProductFields
        }
      }
      pageInfo {
        ...PageInfoFields
      }
    }
  }
  ${PRODUCT_FIELDS}
  ${PAGE_INFO}
`;

export const LIST_COLLECTIONS = gql`
  query ListCollections @inContext(country: PH) {
    collections(first: 50, sortKey: TITLE) {
      nodes {
        id
        handle
        title
        description
        image {
          ...ImageFields
        }
      }
    }
  }
  ${IMAGE}
`;

const CART_FIELDS = gql`
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount {
        ...MoneyFields
      }
    }
    lines(first: 100) {
      nodes {
        id
        quantity
        merchandise {
          ... on ProductVariant {
            id
            price {
              ...MoneyFields
            }
            image {
              ...ImageFields
            }
            product {
              handle
              title
              vendor
            }
          }
        }
      }
    }
  }
  ${MONEY}
  ${IMAGE}
`;

const USER_ERRORS = gql`
  fragment CartUserErrorFields on CartUserError {
    field
    message
    code
  }
`;

export const GET_CART = gql`
  query GetCart($id: ID!) @inContext(country: PH) {
    cart(id: $id) {
      ...CartFields
    }
  }
  ${CART_FIELDS}
`;

export const CREATE_CART = gql`
  mutation CreateCart($lines: [CartLineInput!]) @inContext(country: PH) {
    cartCreate(input: { lines: $lines }) {
      cart {
        ...CartFields
      }
      userErrors {
        ...CartUserErrorFields
      }
    }
  }
  ${CART_FIELDS}
  ${USER_ERRORS}
`;

export const ADD_TO_CART = gql`
  mutation AddToCart($cartId: ID!, $lines: [CartLineInput!]!) @inContext(country: PH) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart {
        ...CartFields
      }
      userErrors {
        ...CartUserErrorFields
      }
    }
  }
  ${CART_FIELDS}
  ${USER_ERRORS}
`;
