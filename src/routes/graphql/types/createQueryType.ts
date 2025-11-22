import { GraphQLList, GraphQLNonNull, GraphQLObjectType } from 'graphql';
import { Prisma, PrismaClient } from '@prisma/client';
import { DefaultArgs } from '@prisma/client/runtime/library.js';
import { UUIDType } from './uuid.js';
import { MemberType } from './MemberType.js';
import { MemberTypeIdEnum } from './MemberTypeIdEnum.js';
import { Post } from './Post.js';

interface Props {
  prisma: PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>;
  Profile: GraphQLObjectType<any, any>;
  User: GraphQLObjectType<any, any>;
}

export function createQueryType({ prisma, Profile, User }: Props) {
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
      memberType: {
        type: MemberType,
        args: { id: { type: MemberTypeIdEnum } },
        resolve: async (_, { id }) =>
          await prisma.memberType.findUnique({ where: { id } }),
      },
      post: {
        type: Post,
        args: { id: { type: new GraphQLNonNull(UUIDType) } },
        resolve: async (_, { id }) => await prisma.post.findUnique({ where: { id } }),
      },
      user: {
        type: User,
        args: { id: { type: new GraphQLNonNull(UUIDType) } },
        resolve: async (_, { id }) => await prisma.user.findUnique({ where: { id } }),
      },
      profile: {
        type: Profile,
        args: { id: { type: new GraphQLNonNull(UUIDType) } },
        resolve: async (_, { id }) => await prisma.profile.findUnique({ where: { id } }),
      },
    }),
  });

  return Query;
}
