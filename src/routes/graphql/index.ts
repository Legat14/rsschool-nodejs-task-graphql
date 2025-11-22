import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { createGqlResponseSchema, gqlResponseSchema } from './schemas.js';
import { GraphQLSchema, graphql } from 'graphql';
import { createProfileType } from './types/createProfileType.js';
import { createUserType } from './types/createUserType.js';
import { createQueryType } from './types/createQueryType.js';

const plugin: FastifyPluginAsyncTypebox = async (fastify) => {
  const { prisma } = fastify;

  const Profile = createProfileType(prisma);
  const User = createUserType({ prisma, Profile });
  const Query = createQueryType({ prisma, Profile, User });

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
