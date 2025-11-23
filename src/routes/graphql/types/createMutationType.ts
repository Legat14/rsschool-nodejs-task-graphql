import { GraphQLNonNull, GraphQLObjectType } from 'graphql';
import { Prisma, PrismaClient } from '@prisma/client';
import { DefaultArgs } from '@prisma/client/runtime/library.js';
import { ChangePostInput, CreatePostInput, Post } from './post.js';
import { ChangeUserInput, CreateUserInput } from './user.js';
import { ChangeProfileInput, CreateProfileInput } from './profile.js';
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
      changePost: {
        type: Post,
        args: {
          id: { type: new GraphQLNonNull(UUIDType) },
          dto: { type: new GraphQLNonNull(ChangePostInput) },
        },
        resolve: async (_, { id, dto }) =>
          await prisma.post.update({ where: { id }, data: dto }),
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
      changeUser: {
        type: User,
        args: {
          id: { type: new GraphQLNonNull(UUIDType) },
          dto: { type: new GraphQLNonNull(ChangeUserInput) },
        },
        resolve: async (_, { id, dto }) =>
          await prisma.user.update({ where: { id }, data: dto }),
      },
      createProfile: {
        type: Profile,
        args: {
          dto: { type: new GraphQLNonNull(CreateProfileInput) },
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
      changeProfile: {
        type: Profile,
        args: {
          id: { type: new GraphQLNonNull(UUIDType) },
          dto: { type: new GraphQLNonNull(ChangeProfileInput) },
        },
        resolve: async (_, { id, dto }) =>
          await prisma.profile.update({ where: { id }, data: dto }),
      },
      subscribeTo: {
        type: UUIDType,
        args: {
          userId: { type: new GraphQLNonNull(UUIDType) },
          authorId: { type: new GraphQLNonNull(UUIDType) },
        },
        resolve: async (_, { userId, authorId }) => {
          await prisma.subscribersOnAuthors.create({
            data: { subscriberId: userId, authorId },
          });
          return authorId;
        },
      },
      unsubscribeFrom: {
        type: UUIDType,
        args: {
          userId: { type: new GraphQLNonNull(UUIDType) },
          authorId: { type: new GraphQLNonNull(UUIDType) },
        },
        resolve: async (_, { userId, authorId }) => {
          await prisma.subscribersOnAuthors.delete({
            where: { subscriberId_authorId: { subscriberId: userId, authorId } },
          });
          return authorId;
        },
      },
    }),
  });

  return Mutation;
}
