const graphql = {
  id: 'graphql', title: 'GraphQL', color: 'rose',
  category: 'Backend',
  description: 'Schemas, queries, resolvers, pagination, client code and security',
  sections: [
    {
      title: 'Asking for Data',
      items: [
        { label: 'Query', language: 'graphql', code: `query GetUser($id: ID!, $withPosts: Boolean = true) {\n  user(id: $id) {\n    id\n    name\n    posts(first: 5) @include(if: $withPosts) {\n      title\n    }\n  }\n}` },
        { label: 'Aliases and fragments', language: 'graphql', code: `query Compare {\n  ada: user(id: "1") { ...UserCard }\n  bob: user(id: "2") { ...UserCard }\n}\n\nfragment UserCard on User {\n  id\n  name\n  avatarUrl\n}` },
        { label: 'Interfaces and unions', language: 'graphql', code: `query Search {\n  search(text: "graph") {\n    __typename\n    ... on User { name }\n    ... on Post { title }\n  }\n}` },
        { label: 'Mutations and subscriptions', language: 'graphql', code: `mutation AddPost($input: AddPostInput!) {\n  addPost(input: $input) {\n    post { id title }\n    errors { field message }\n  }\n}\n\nsubscription OnComment($postId: ID!) {\n  commentAdded(postId: $postId) { id text }\n}` },
        { label: 'Over HTTP', language: 'bash', code: `curl https://api.example.com/graphql \\\n  -H 'Content-Type: application/json' \\\n  -d '{"query":"query($id: ID!) { user(id: $id) { name } }","variables":{"id":"1"}}'` },
      ]
    },
    {
      title: 'Schema',
      items: [
        { label: 'Types', language: 'graphql', code: `type User {\n  id: ID!\n  name: String!            # ! means never null\n  age: Int\n  role: Role!\n  posts(first: Int = 10): [Post!]!   # a list that is never null, with no nulls inside\n}\n\nenum Role { ADMIN MEMBER }\nscalar DateTime\n\ninterface Node { id: ID! }\ntype Post implements Node {\n  id: ID!\n  title: String!\n  createdAt: DateTime!\n  oldTitle: String @deprecated(reason: "Use title")\n}\nunion SearchResult = User | Post` },
        { label: 'Entry points and inputs', language: 'graphql', code: `type Query {\n  user(id: ID!): User\n  search(text: String!): [SearchResult!]!\n}\n\ntype Mutation {\n  addPost(input: AddPostInput!): AddPostPayload!\n}\n\ninput AddPostInput {\n  title: String!\n  tags: [String!] = []\n}\ntype AddPostPayload {\n  post: Post\n  errors: [UserError!]!\n}\ntype UserError { field: String  message: String! }` },
        { label: 'Pagination by cursor', language: 'graphql', code: `type PostConnection {\n  edges: [PostEdge!]!\n  pageInfo: PageInfo!\n}\ntype PostEdge { cursor: String!  node: Post! }\ntype PageInfo { hasNextPage: Boolean!  endCursor: String }\n\n# posts(first: 10, after: "abc") { edges { node { title } } pageInfo { hasNextPage endCursor } }` },
        { label: 'Changing a schema safely', language: 'text', code: `Safe      add a type, a field, or an optional argument\nBreaking  remove or rename a field, make an argument required,\n          let a field that was never null become null\nInstead   add the new field, mark the old one @deprecated, watch usage, then remove` },
      ]
    },
    {
      title: 'Server',
      items: [
        { label: 'Apollo Server', language: 'javascript', code: `import { ApolloServer } from '@apollo/server'\nimport { startStandaloneServer } from '@apollo/server/standalone'\n\nconst resolvers = {\n  Query: {\n    user: (parent, { id }, { db }) => db.users.find(id),\n  },\n  User: {\n    posts: (user, { first }, { loaders }) => loaders.postsByUser.load(user.id),\n  },\n  Mutation: {\n    addPost: async (parent, { input }, { db, user }) => {\n      if (!user) throw new GraphQLError('Sign in first', { extensions: { code: 'UNAUTHENTICATED' } })\n      return { post: await db.posts.create({ ...input, userId: user.id }), errors: [] }\n    },\n  },\n}\n\nconst server = new ApolloServer({ typeDefs, resolvers })\nawait startStandaloneServer(server, {\n  context: async ({ req }) => ({ db, user: await getUser(req), loaders: makeLoaders() }),\n})` },
        { label: 'Stop N+1 queries', language: 'javascript', code: `import DataLoader from 'dataloader'\n\n// 100 users ask for posts: one query instead of 100\nconst makeLoaders = () => ({\n  postsByUser: new DataLoader(async (userIds) => {\n    const posts = await db.posts.whereUserIdIn(userIds)\n    return userIds.map((id) => posts.filter((p) => p.userId === id))   // same order as the ids\n  }),\n})`, note: 'Make new loaders for every request, or one user could see another\'s cached data.' },
        { label: 'What an error looks like', language: 'json', code: `{\n  "data": { "user": null },\n  "errors": [\n    {\n      "message": "User not found",\n      "path": ["user"],\n      "extensions": { "code": "NOT_FOUND" }\n    }\n  ]\n}`, note: 'The status is often 200 even when something failed. Always check errors, and expect partial data.' },
      ]
    },
    {
      title: 'Client',
      items: [
        { label: 'Apollo Client in React', language: 'jsx', code: `import { gql } from '@apollo/client'\nimport { useMutation, useQuery } from '@apollo/client/react'   // v3: import from '@apollo/client'\n\nconst GET_POSTS = gql\`query Posts { posts { id title } }\`\nconst ADD_POST = gql\`mutation Add($title: String!) { addPost(title: $title) { id title } }\`\n\nfunction Posts() {\n  const { data, loading, error } = useQuery(GET_POSTS)\n  const [addPost, { loading: saving }] = useMutation(ADD_POST, { refetchQueries: [GET_POSTS] })\n\n  if (loading) return <p>Loading…</p>\n  if (error) return <p role="alert">{error.message}</p>\n  return (\n    <>\n      <button disabled={saving} onClick={() => addPost({ variables: { title: 'Hi' } })}>Add</button>\n      <ul>{data.posts.map((p) => <li key={p.id}>{p.title}</li>)}</ul>\n    </>\n  )\n}` },
        { label: 'Without a library', language: 'javascript', code: `async function gqlFetch(query, variables) {\n  const res = await fetch('/graphql', {\n    method: 'POST',\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify({ query, variables }),\n  })\n  const { data, errors } = await res.json()\n  if (errors?.length) throw new Error(errors[0].message)\n  return data\n}` },
        { label: 'Types from your schema', language: 'bash', code: `npm install -D @graphql-codegen/cli @graphql-codegen/client-preset\nnpx graphql-code-generator init\nnpx graphql-codegen --watch` },
      ]
    },
    {
      title: 'Safety & Choosing',
      items: [
        { label: 'Protect the server', language: 'text', code: `Limit depth        user { friends { friends { friends … } } } can sink a server\nLimit cost         price each field, reject expensive queries\nCap list sizes     first: 1000000\nPersisted queries  only run queries your own apps registered\nCheck permission   in resolvers or below, for every object, not only at the top\nIntrospection      turn off in production for private APIs` },
        { label: 'GraphQL or REST?', language: 'text', code: `GraphQL   many kinds of client, nested data, screens that change often\nREST      simple resources, public APIs, files, easy HTTP caching\n\nYou can use both` },
      ]
    },
  ]
}

export default graphql
