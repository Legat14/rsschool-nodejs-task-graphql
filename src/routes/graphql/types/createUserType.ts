import { GraphQLFloat, GraphQLList, GraphQLObjectType, GraphQLString } from 'graphql';
import { Prisma, PrismaClient } from '@prisma/client';
import { DefaultArgs } from '@prisma/client/runtime/library.js';
import { UUIDType } from './uuid.js';
import { Post } from './Post.js';

interface Props {
  prisma: PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>;
  Profile: GraphQLObjectType<any, any>;
}

export function createUserType({ prisma, Profile }: Props) {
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

  return User;
}
