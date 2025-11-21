import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { createGqlResponseSchema, gqlResponseSchema } from './schemas.js';
import {
  GraphQLObjectType,
  GraphQLFloat,
  GraphQLList,
  GraphQLSchema,
  GraphQLString,
  graphql,
} from 'graphql';
import { UUIDType } from './types/uuid.js';

const plugin: FastifyPluginAsyncTypebox = async (fastify) => {
  const { prisma } = fastify;

  const MemberType = new GraphQLObjectType({
    name: 'MemberType',
    fields: () => ({
      id: { type: GraphQLString },
      discount: { type: GraphQLFloat },
      postsLimitPerMonth: { type: GraphQLFloat },
    }),
  });

  const Post = new GraphQLObjectType({
    name: 'Post',
    fields: () => ({
      id: { type: UUIDType },
      title: { type: GraphQLString },
      content: { type: GraphQLString },
    }),
  });

  const User = new GraphQLObjectType({
    name: 'User',
    fields: () => ({
      id: { type: UUIDType },
      name: { type: GraphQLString },
      balance: { type: GraphQLFloat },
      profile: {
        type: Profile,
        resolve: async (user) =>
          (await prisma.profile.findUnique({ where: { userId: user.id } })) ?? null,
      },
      posts: {
        type: new GraphQLList(Post),
        resolve: async (user) =>
          (await prisma.post.findMany({ where: { authorId: user.id } })) ?? [],
      },
      userSubscribedTo: {
        type: new GraphQLList(User),
        resolve: async (user) => {
          const rows = await prisma.subscribersOnAuthors.findMany({
            where: { subscriberId: user.id },
            include: { author: true },
          });
          return rows.map((row) => row.author) ?? [];
        },
      },
      subscribedToUser: {
        type: new GraphQLList(User),
        resolve: async (user) => {
          const rows = await prisma.subscribersOnAuthors.findMany({
            where: { authorId: user.id },
            include: { subscriber: true },
          });
          return rows.map((row) => row.subscriber) ?? [];
        },
      },
    }),
  });

  const Profile = new GraphQLObjectType({
    name: 'Profile',
    fields: () => ({
      id: { type: UUIDType },
      isMale: { type: GraphQLString },
      yearOfBirth: { type: GraphQLFloat },
      memberType: {
        type: MemberType,
        resolve: async (profile) =>
          (await prisma.memberType.findUnique({ where: { id: profile.memberTypeId } })) ??
          null,
      },
    }),
  });

  const Query = new GraphQLObjectType({
    name: 'Query',
    fields: () => ({
      memberTypes: {
        type: new GraphQLList(MemberType),
        resolve: async () => (await prisma.memberType.findMany()) ?? [],
      },
      posts: {
        type: new GraphQLList(Post),
        resolve: async () => (await prisma.post.findMany()) ?? [],
      },
      users: {
        type: new GraphQLList(User),
        resolve: async () => (await prisma.user.findMany()) ?? [],
      },
      profiles: {
        type: new GraphQLList(Profile),
        resolve: async () => (await prisma.profile.findMany()) ?? [],
      },
    }),
  });

  const schema = new GraphQLSchema({ query: Query });

  fastify.route({
    url: '/',
    method: 'POST',
    schema: {
      ...createGqlResponseSchema,
      response: { 200: gqlResponseSchema },
    },
    async handler(req) {
      const { query, variables } = req.body;

      return graphql({
        schema,
        source: query,
        variableValues: variables,
      });
    },
  });
};

export default plugin;
