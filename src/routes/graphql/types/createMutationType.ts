import { GraphQLNonNull, GraphQLObjectType, GraphQLString } from 'graphql';
import { Prisma, PrismaClient } from '@prisma/client';
import { DefaultArgs } from '@prisma/client/runtime/library.js';
import { CreatePostInput, Post } from './post.js';
import { CreateUserInput } from './user.js';
import { GraphQLProfileInput } from './profile.js';
import { UUIDType } from './uuid.js';

interface Props {
  prisma: PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>;
  User: GraphQLObjectType<any, any>;
  Profile: GraphQLObjectType<any, any>;
}

export function createMutationType({ prisma, User, Profile }: Props) {
  const Mutation = new GraphQLObjectType({
    name: 'Mutation',
    fields: () => ({
      createPost: {
        type: Post,
        args: {
          dto: { type: new GraphQLNonNull(CreatePostInput) },
        },
        resolve: async (_, { dto }) => await prisma.post.create({ data: dto }),
      },
      deletePost: {
        type: UUIDType,
        args: {
          id: { type: new GraphQLNonNull(UUIDType) },
        },
        resolve: async (_, { id }) => {
          await prisma.post.delete({ where: { id } });
          return id;
        },
      },
      createUser: {
        type: User,
        args: {
          dto: { type: new GraphQLNonNull(CreateUserInput) },
        },
        resolve: async (_, { dto }) => await prisma.user.create({ data: dto }),
      },
      deleteUser: {
        type: UUIDType,
        args: {
          id: { type: new GraphQLNonNull(UUIDType) },
        },
        resolve: async (_, { id }) => {
          await prisma.user.delete({ where: { id } });
          return id;
        },
      },
      createProfile: {
        type: Profile,
        args: {
          dto: { type: new GraphQLNonNull(GraphQLProfileInput) },
        },
        resolve: async (_, { dto }) => await prisma.profile.create({ data: dto }),
      },
      deleteProfile: {
        type: UUIDType,
        args: {
          id: { type: new GraphQLNonNull(UUIDType) },
        },
        resolve: async (_, { id }) => {
          await prisma.profile.delete({ where: { id } });
          return id;
        },
      },
    }),
  });

  return Mutation;
}
