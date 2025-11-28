import { GraphQLSchema, graphql, parse, validate } from 'graphql';
import depthLimit from 'graphql-depth-limit';
import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import { createGqlResponseSchema, gqlResponseSchema } from './schemas.js';
import { createQueryType } from './types/createQueryType.js';
import { createMutationType } from './types/createMutationType.js';
import { createLoaders } from './createLoaders.js';

const plugin: FastifyPluginAsyncTypebox = async (fastify) => {
  const { prisma } = fastify;

  const Query = createQueryType(prisma);
  const Mutation = createMutationType(prisma);

  const schema = new GraphQLSchema({ query: Query, mutation: Mutation });

  fastify.route({
    url: '/',
    method: 'POST',
    schema: {
      ...createGqlResponseSchema,
      response: { 200: gqlResponseSchema },
    },
    async handler(req) {
      const { query, variables } = req.body;

      const loaders = createLoaders(prisma);

      const queryObject = parse(query);
      const validationErrors = validate(schema, queryObject, [depthLimit(5)]);

      if (validationErrors.length > 0) {
        return {
          data: null,
          errors: validationErrors,
        };
      }

      return graphql({
        schema,
        source: query,
        variableValues: variables,
        contextValue: { loaders },
      });
    },
  });
};

export default plugin;
